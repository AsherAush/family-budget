"""Duplicate-user merge migration: same email, different case.

Simulates the historical bug: an uppercase account created before
normalization plus a lowercase re-register, each with its own data.
The startup migration must merge everything into the lowest id,
normalize emails, and make duplicates impossible afterwards.
"""
import os
import tempfile
import uuid
from datetime import date

os.environ.setdefault("DATABASE_URL", f"sqlite:///{tempfile.mktemp(suffix='.db')}")

from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

from app.core.database import Base, _merge_duplicate_users
from app.core.security import hash_password
from app.domain import models  # noqa: F401  (register tables)
from app.domain.models import (
    BalanceItem, Budget, CategoryRule, Goal, RecurringRule, Transaction, User,
)
from app.main import app
from approval_helpers import approve_email

c = TestClient(app)

import pytest


@pytest.fixture(autouse=True)
def clear_auth_rate_limit():
    c.get('/health')
    node = app.middleware_stack
    while node is not None:
        if hasattr(node, 'hits'):
            node.hits.clear()
        node = getattr(node, 'app', None)
    yield


def _seed_dup_users(eng):
    session = sessionmaker(bind=eng)()
    keeper = User(email="Dup@Example.COM",
                  password_hash=hash_password("password123"))
    dup = User(email="dup@example.com",
               password_hash=hash_password("otherpass123"))
    session.add_all([keeper, dup])
    session.commit()
    for uid, note in ((keeper.id, "keeper-tx"), (dup.id, "dup-tx")):
        session.add_all([
            Transaction(user_id=uid, type="expense", category="food",
                        subcategory="groceries", amount=50, note=note,
                        date=date(2026, 12, 1)),
            BalanceItem(user_id=uid, kind="asset", name=f"acc-{uid}", amount=100),
            RecurringRule(user_id=uid, type="expense", category="bills",
                          amount=200, day_of_month=1),
            Goal(user_id=uid, name=f"goal-{uid}", target_amount=1000),
            # Same pattern/category on both: keeper's must win.
            CategoryRule(user_id=uid, pattern="shufersal", type="expense",
                         category="food", subcategory="groceries"),
            Budget(user_id=uid, category="food", subcategory="",
                   monthly_limit=1000 if uid == keeper.id else 9999),
        ])
    # Non-conflicting rows on the duplicate must survive the merge.
    session.add_all([
        CategoryRule(user_id=dup.id, pattern="pharmacy", type="expense",
                     category="health", subcategory=""),
        Budget(user_id=dup.id, category="transport", subcategory="",
               monthly_limit=300),
    ])
    session.commit()
    ids = (keeper.id, dup.id)
    session.close()
    return ids


def test_merge_duplicate_users_case_insensitive():
    eng = create_engine(f"sqlite:///{tempfile.mktemp(suffix='.db')}")
    Base.metadata.create_all(eng)
    keeper_id, dup_id = _seed_dup_users(eng)
    assert keeper_id < dup_id

    _merge_duplicate_users(eng)
    _merge_duplicate_users(eng)  # idempotent: second run is a no-op

    with eng.connect() as conn:
        users = conn.execute(text("SELECT id, email FROM users")).fetchall()
        assert users == [(keeper_id, "dup@example.com")]
        for table, expected in (("transactions", 2), ("balance_items", 2),
                                ("recurring_rules", 2), ("goals", 2),
                                ("category_rules", 2), ("budgets", 2)):
            owners = conn.execute(text(
                f"SELECT DISTINCT user_id FROM {table}")).fetchall()
            count = conn.execute(text(
                f"SELECT COUNT(*) FROM {table}")).scalar()
            assert owners == [(keeper_id,)], table
            assert count == expected, table
        # Keeper's conflicting budget/rule won.
        limit = conn.execute(text(
            "SELECT monthly_limit FROM budgets WHERE category = 'food'"
        )).scalar()
        assert limit == 1000

    # DB-level guard: another case-variant insert is now impossible.
    session = sessionmaker(bind=eng)()
    session.add(User(email="DUP@EXAMPLE.COM", password_hash="x"))
    try:
        session.commit()
        raise AssertionError("duplicate email insert should have failed")
    except Exception:
        session.rollback()
    finally:
        session.close()
        eng.dispose()


def test_register_and_login_case_variants_rejected_and_ok():
    email = f"case-{uuid.uuid4().hex[:8]}@test.com"
    r = c.post('/auth/register',
               json={'email': email.upper(), 'password': 'password123'})
    assert r.status_code == 200
    # Same email, different case: rejected as duplicate.
    r = c.post('/auth/register',
               json={'email': email, 'password': 'password123'})
    assert r.status_code == 400
    approve_email(email)
    # Login with yet another casing works.
    r = c.post('/auth/login',
               data={'username': email.replace('@', '@').title(),
                     'password': 'password123'})
    assert r.status_code == 200

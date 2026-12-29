"""Registration approval: pending until the ADMIN_EMAIL approves."""
import os
import tempfile
import uuid

os.environ.setdefault("DATABASE_URL",
                      f"sqlite:///{tempfile.mktemp(suffix='.db')}")

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.routers import auth as auth_router

c = TestClient(app)


@pytest.fixture(autouse=True)
def clear_auth_rate_limit():
    c.get('/health')
    node = app.middleware_stack
    while node is not None:
        if hasattr(node, 'hits'):
            node.hits.clear()
        node = getattr(node, 'app', None)
    yield


def unique_email(prefix="appr"):
    return f"{prefix}-{uuid.uuid4().hex[:8]}@test.com"


def register(email, password="password123"):
    return c.post('/auth/register',
                  json={'email': email, 'password': password})


def login(email, password="password123"):
    return c.post('/auth/login',
                  data={'username': email, 'password': password})


def make_admin(monkeypatch):
    """Register the admin account (auto-approved) and return headers."""
    email = unique_email("admin")
    monkeypatch.setenv("ADMIN_EMAIL", email.upper())  # case-insensitive
    r = register(email)
    assert r.status_code == 200 and 'access_token' in r.json(), r.text
    return email, {'Authorization': 'Bearer ' + r.json()['access_token']}


def test_pending_cannot_login_until_admin_approves(monkeypatch):
    _, admin_h = make_admin(monkeypatch)
    email = unique_email()
    r = register(email)
    assert r.status_code == 200
    assert r.json()['status'] == 'pending'
    assert 'access_token' not in r.json()
    assert 'ממתין לאישור' in r.json()['message']

    r = login(email)
    assert r.status_code == 403
    assert 'ממתין לאישור' in r.json()['detail']

    users = c.get('/admin/users', headers=admin_h).json()
    pending = [u for u in users if u['email'] == email]
    assert len(pending) == 1 and pending[0]['status'] == 'pending'
    assert users[0]['status'] == 'pending'  # pending listed first

    r = c.post(f"/admin/users/{pending[0]['id']}/approve", headers=admin_h)
    assert r.status_code == 200 and r.json()['status'] == 'approved'
    r = login(email)
    assert r.status_code == 200 and 'access_token' in r.json()


def test_reject_deletes_pending_and_block_unblock(monkeypatch):
    _, admin_h = make_admin(monkeypatch)

    rejected = unique_email("reject")
    register(rejected)
    uid = [u for u in c.get('/admin/users', headers=admin_h).json()
           if u['email'] == rejected][0]['id']
    assert c.post(f'/admin/users/{uid}/reject',
                  headers=admin_h).status_code == 200
    assert login(rejected).status_code == 401  # account is gone
    # Can register again after rejection (fresh pending request).
    assert register(rejected).json()['status'] == 'pending'

    email = unique_email("block")
    register(email)
    uid = [u for u in c.get('/admin/users', headers=admin_h).json()
           if u['email'] == email][0]['id']
    c.post(f'/admin/users/{uid}/approve', headers=admin_h)
    token = login(email).json()['access_token']
    h = {'Authorization': 'Bearer ' + token}
    assert c.get('/transactions', headers=h).status_code == 200

    # Rejecting an approved account is refused; block instead.
    assert c.post(f'/admin/users/{uid}/reject',
                  headers=admin_h).status_code == 400
    assert c.post(f'/admin/users/{uid}/block',
                  headers=admin_h).json()['status'] == 'blocked'
    assert login(email).status_code == 403
    # Even the previously issued token stops working.
    assert c.get('/transactions', headers=h).status_code == 403

    assert c.post(f'/admin/users/{uid}/unblock',
                  headers=admin_h).json()['status'] == 'approved'
    assert login(email).status_code == 200


def test_non_admin_cannot_use_admin_endpoints(monkeypatch):
    _, admin_h = make_admin(monkeypatch)
    email = unique_email("plain")
    register(email)
    uid = [u for u in c.get('/admin/users', headers=admin_h).json()
           if u['email'] == email][0]['id']
    c.post(f'/admin/users/{uid}/approve', headers=admin_h)
    h = {'Authorization': 'Bearer ' + login(email).json()['access_token']}

    assert c.get('/auth/me', headers=h).json()['is_admin'] is False
    assert c.get('/admin/users', headers=h).status_code == 403
    assert c.post(f'/admin/users/{uid}/block',
                  headers=h).status_code == 403
    assert c.get('/admin/users').status_code == 401

    me = c.get('/auth/me', headers=admin_h).json()
    assert me['is_admin'] is True and me['status'] == 'approved'
    # Admin cannot block/reject themselves.
    assert c.post(f"/admin/users/{me['id']}/block",
                  headers=admin_h).status_code == 400
    assert c.post(f"/admin/users/{me['id']}/reject",
                  headers=admin_h).status_code == 400


def test_google_new_user_pending_then_approved(monkeypatch):
    _, admin_h = make_admin(monkeypatch)
    email = unique_email("google")
    monkeypatch.setenv("GOOGLE_CLIENT_ID", "test-client-id")
    monkeypatch.setattr(auth_router, "verify_google_credential",
                        lambda credential, client_id: (email, None))
    r = c.post('/auth/google', json={'credential': 'fake-id-token-123'})
    assert r.status_code == 403
    assert 'ממתין לאישור' in r.json()['detail']

    uid = [u for u in c.get('/admin/users', headers=admin_h).json()
           if u['email'] == email][0]['id']
    c.post(f'/admin/users/{uid}/approve', headers=admin_h)
    r = c.post('/auth/google', json={'credential': 'fake-id-token-123'})
    assert r.status_code == 200 and 'access_token' in r.json()


def test_existing_approved_user_unaffected(monkeypatch):
    """Accounts approved before this feature (status default) and the
    admin keep logging in; only new registrations wait."""
    admin_email, admin_h = make_admin(monkeypatch)
    assert login(admin_email).status_code == 200
    # Simulate a pre-feature row: status column default is approved.
    from app.core.database import SessionLocal
    from app.core.security import hash_password
    from app.domain.models import User
    email = unique_email("legacy")
    session = SessionLocal()
    session.add(User(email=email,
                     password_hash=hash_password("password123")))
    session.commit()
    session.close()
    assert login(email).status_code == 200

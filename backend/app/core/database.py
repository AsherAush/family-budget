"""Engine/session factory and tiny migration helper."""
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import declarative_base, sessionmaker
from .config import settings

_connect_args = {"check_same_thread": False} if settings.database_url.startswith("sqlite") else {}
engine = create_engine(settings.database_url, pool_pre_ping=True, pool_recycle=300, connect_args=_connect_args)
SessionLocal = sessionmaker(bind=engine, autoflush=False)
Base = declarative_base()

def get_db():
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()

def _merge_duplicate_users(eng):
    """Merge accounts whose emails differ only by case/whitespace.

    Historical rows could exist before email normalization (e.g. an
    uppercase original and a lowercase re-register). For each
    lower(trim(email)) group the lowest id is the keeper: every
    user-owned row is reassigned to it, then duplicate user rows are
    deleted and all emails normalized. Idempotent and safe to run on
    every startup; afterwards a unique index on lower(trim(email))
    makes duplicates impossible at the DB level. Works on Postgres
    and SQLite. Never logs emails or hashes.
    """
    insp = inspect(eng)
    if "users" not in insp.get_table_names():
        return
    owned = [t for t in insp.get_table_names()
             if t not in ("users", "household_members", "household_invites",
                          "households")
             and "user_id" in [c["name"] for c in insp.get_columns(t)]]
    with eng.begin() as conn:
        if eng.dialect.name == "postgresql":
            # Serialize concurrent startups running this migration.
            conn.execute(text("SELECT pg_advisory_xact_lock(727272)"))
        rows = conn.execute(
            text("SELECT id, email FROM users ORDER BY id")).fetchall()
        groups = {}
        for uid, email in rows:
            groups.setdefault((email or "").strip().lower(), []).append(uid)
        for ids in groups.values():
            if len(ids) < 2:
                continue
            keeper, dups = ids[0], ids[1:]
            for dup in dups:
                # Unique-conflict rows: keeper's version wins.
                if "category_rules" in owned:
                    conn.execute(text(
                        "DELETE FROM category_rules WHERE user_id = :dup "
                        "AND pattern IN (SELECT pattern FROM category_rules "
                        "WHERE user_id = :keeper)"),
                        {"dup": dup, "keeper": keeper})
                if "budgets" in owned:
                    conn.execute(text(
                        "DELETE FROM budgets WHERE user_id = :dup AND EXISTS ("
                        "SELECT 1 FROM budgets k WHERE k.user_id = :keeper "
                        "AND k.category = budgets.category "
                        "AND COALESCE(k.subcategory, '') = "
                        "COALESCE(budgets.subcategory, ''))"),
                        {"dup": dup, "keeper": keeper})
                if "household_members" in insp.get_table_names():
                    conn.execute(text(
                        "DELETE FROM household_members WHERE user_id = :dup"),
                        {"dup": dup})
                    conn.execute(text(
                        "UPDATE households SET owner_id = :keeper "
                        "WHERE owner_id = :dup"),
                        {"dup": dup, "keeper": keeper})
                    conn.execute(text(
                        "UPDATE household_invites SET invited_by = :keeper "
                        "WHERE invited_by = :dup"),
                        {"dup": dup, "keeper": keeper})
                for table in owned:
                    conn.execute(text(
                        f"UPDATE {table} SET user_id = :keeper "
                        f"WHERE user_id = :dup"),
                        {"dup": dup, "keeper": keeper})
                conn.execute(text("DELETE FROM users WHERE id = :dup"),
                             {"dup": dup})
        # Normalize after duplicates are gone, so the plain unique
        # constraint on email cannot be violated mid-update.
        conn.execute(text(
            "UPDATE users SET email = lower(trim(email)) "
            "WHERE email <> lower(trim(email))"))
        conn.execute(text(
            "CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_idx "
            "ON users (lower(trim(email)))"))

def init_db():
    from ..domain import models  # noqa: F401  (register tables)
    Base.metadata.create_all(engine)
    # Tiny migrations for columns added after first release.
    wanted = {
        "transactions": {"subcategory": "VARCHAR DEFAULT ''"},
        "users": {"reset_token_hash": "VARCHAR", "reset_expires_at": "TIMESTAMP",
                  "status": "VARCHAR DEFAULT 'approved'",
                  "created_at": "TIMESTAMP", "name": "VARCHAR"},
    }
    insp = inspect(engine)
    for table, columns in wanted.items():
        existing = [c["name"] for c in insp.get_columns(table)]
        for name, ddl in columns.items():
            if name not in existing:
                with engine.begin() as conn:
                    conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {name} {ddl}"))
    _merge_duplicate_users(engine)
    _backfill_households(engine)


def _backfill_households(eng):
    """Every existing user gets a personal household as owner.

    Idempotent, one transaction, advisory-locked on Postgres like
    the duplicate-user merge. New tables come from create_all; this
    only fills memberships for users who predate sharing.
    """
    insp = inspect(eng)
    if "households" not in insp.get_table_names():
        return
    with eng.begin() as conn:
        if eng.dialect.name == "postgresql":
            conn.execute(text("SELECT pg_advisory_xact_lock(727273)"))
        missing = conn.execute(text(
            "SELECT u.id FROM users u LEFT JOIN household_members m "
            "ON m.user_id = u.id WHERE m.id IS NULL ORDER BY u.id"
        )).fetchall()
        for (uid,) in missing:
            house = conn.execute(text(
                "SELECT id FROM households WHERE owner_id = :uid "
                "ORDER BY id LIMIT 1"), {"uid": uid}).fetchone()
            if house is None:
                conn.execute(text(
                    "INSERT INTO households (owner_id) VALUES (:uid)"),
                    {"uid": uid})
                house = conn.execute(text(
                    "SELECT id FROM households WHERE owner_id = :uid "
                    "ORDER BY id LIMIT 1"), {"uid": uid}).fetchone()
            conn.execute(text(
                "INSERT INTO household_members "
                "(household_id, user_id, role) VALUES (:hid, :uid, 'owner')"),
                {"hid": house[0], "uid": uid})

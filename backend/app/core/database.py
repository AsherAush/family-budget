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
                    # Multi-workspace: keep the duplicate's memberships,
                    # dropping only rows for a household the keeper is
                    # already a member of (pair-unique conflict).
                    conn.execute(text(
                        "DELETE FROM household_members WHERE user_id = :dup "
                        "AND household_id IN (SELECT household_id FROM "
                        "household_members WHERE user_id = :keeper)"),
                        {"dup": dup, "keeper": keeper})
                    conn.execute(text(
                        "UPDATE household_members SET user_id = :keeper "
                        "WHERE user_id = :dup"),
                        {"dup": dup, "keeper": keeper})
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
        "households": {"name": "VARCHAR"},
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
    # Pair-unique must replace single-user unique before the merge
    # reassigns memberships to a keeper who already has some.
    _migrate_household_member_unique(engine)
    _merge_duplicate_users(engine)
    _backfill_households(engine)


def _migrate_household_member_unique(eng):
    """Multi-workspace: unique (household_id, user_id) replaces the
    old unique (user_id) that allowed one membership per user.

    Postgres: drop the old constraint, add a pair unique index.
    SQLite cannot drop a constraint, so a table with a single-column
    unique on user_id is recreated preserving every row/id.
    Idempotent; advisory-locked on Postgres like the other migrations.
    """
    insp = inspect(eng)
    if "household_members" not in insp.get_table_names():
        return
    if eng.dialect.name == "postgresql":
        with eng.begin() as conn:
            conn.execute(text("SELECT pg_advisory_xact_lock(727274)"))
            conn.execute(text(
                "ALTER TABLE household_members "
                "DROP CONSTRAINT IF EXISTS uq_household_member_user"))
            conn.execute(text(
                "DROP INDEX IF EXISTS uq_household_member_user"))
            conn.execute(text(
                "CREATE UNIQUE INDEX IF NOT EXISTS "
                "uq_household_member_household_user "
                "ON household_members (household_id, user_id)"))
        return
    unique_cols = [list(u["column_names"])
                   for u in insp.get_unique_constraints("household_members")]
    unique_cols += [list(i["column_names"])
                    for i in insp.get_indexes("household_members")
                    if i.get("unique")]
    if ["household_id", "user_id"] in unique_cols and ["user_id"] not in unique_cols:
        return  # already migrated (fresh create_all lands here)
    columns = [c["name"] for c in insp.get_columns("household_members")]
    common = [c for c in ("id", "household_id", "user_id", "role",
                          "created_at") if c in columns]
    cols = ", ".join(common)
    with eng.begin() as conn:
        if ["user_id"] in unique_cols:
            conn.execute(text("DROP TABLE IF EXISTS household_members_new"))
            conn.execute(text(
                "CREATE TABLE household_members_new ("
                "id INTEGER NOT NULL PRIMARY KEY, "
                "household_id INTEGER NOT NULL "
                "REFERENCES households (id), "
                "user_id INTEGER NOT NULL REFERENCES users (id), "
                "role VARCHAR NOT NULL, "
                "created_at DATETIME, "
                "CONSTRAINT uq_household_member_household_user "
                "UNIQUE (household_id, user_id))"))
            conn.execute(text(
                f"INSERT INTO household_members_new ({cols}) "
                f"SELECT {cols} FROM household_members"))
            conn.execute(text("DROP TABLE household_members"))
            conn.execute(text(
                "ALTER TABLE household_members_new "
                "RENAME TO household_members"))
            conn.execute(text(
                "CREATE INDEX IF NOT EXISTS ix_household_members_household_id "
                "ON household_members (household_id)"))
            conn.execute(text(
                "CREATE INDEX IF NOT EXISTS ix_household_members_user_id "
                "ON household_members (user_id)"))
        else:
            conn.execute(text(
                "CREATE UNIQUE INDEX IF NOT EXISTS "
                "uq_household_member_household_user "
                "ON household_members (household_id, user_id)"))


def _backfill_households(eng):
    """Every user has their own household + owner membership.

    Covers users who predate sharing and members of someone else's
    household who lack an own one (under the old single-membership
    model joining moved their only membership row away). Also repairs
    the owner membership of every household a user owns (e.g. one
    reassigned by the duplicate-user merge). Idempotent, one
    transaction, advisory-locked on Postgres like the other migrations.
    """
    insp = inspect(eng)
    if "households" not in insp.get_table_names():
        return
    with eng.begin() as conn:
        if eng.dialect.name == "postgresql":
            conn.execute(text("SELECT pg_advisory_xact_lock(727273)"))
        user_ids = [row[0] for row in conn.execute(
            text("SELECT id FROM users ORDER BY id")).fetchall()]
        for uid in user_ids:
            owned = [row[0] for row in conn.execute(text(
                "SELECT id FROM households WHERE owner_id = :uid "
                "ORDER BY id"), {"uid": uid}).fetchall()]
            if not owned:
                conn.execute(text(
                    "INSERT INTO households (owner_id) VALUES (:uid)"),
                    {"uid": uid})
                owned = [row[0] for row in conn.execute(text(
                    "SELECT id FROM households WHERE owner_id = :uid "
                    "ORDER BY id"), {"uid": uid}).fetchall()]
            for hid in owned:
                member = conn.execute(text(
                    "SELECT id, role FROM household_members "
                    "WHERE household_id = :hid AND user_id = :uid"),
                    {"hid": hid, "uid": uid}).fetchone()
                if member is None:
                    conn.execute(text(
                        "INSERT INTO household_members "
                        "(household_id, user_id, role) "
                        "VALUES (:hid, :uid, 'owner')"),
                        {"hid": hid, "uid": uid})
                elif member[1] != "owner":
                    conn.execute(text(
                        "UPDATE household_members SET role = 'owner' "
                        "WHERE id = :mid"), {"mid": member[0]})

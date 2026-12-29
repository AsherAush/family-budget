"""Household sharing: editor/viewer, invites, isolation, removal."""
import uuid

from fastapi.testclient import TestClient

from app.main import app
from tests.approval_helpers import register_approved_token

client = TestClient(app)


def _email(tag):
    return f"{tag}-{uuid.uuid4().hex[:8]}@example.com"


def _auth(token, household_id=None):
    headers = {"Authorization": f"Bearer {token}"}
    if household_id is not None:
        headers["X-Household-Id"] = str(household_id)
    return headers


def _add_tx(token, amount=100, household_id=None):
    r = client.post("/transactions", headers=_auth(token, household_id), json={
        "type": "expense", "category": "מזון", "subcategory": "סופר",
        "amount": amount, "note": "בדיקה", "date": "2026-12-01"})
    assert r.status_code == 200, r.text
    return r.json()


def _txs(token, household_id=None):
    r = client.get("/transactions?month=2026-12",
                   headers=_auth(token, household_id))
    assert r.status_code == 200, r.text
    return r.json()


def _invite(owner_token, email, role="editor"):
    r = client.post("/household/invites", headers=_auth(owner_token),
                    json={"email": email, "role": role})
    assert r.status_code == 200, r.text
    return r.json()


def test_invited_new_user_auto_joins_approved_and_shares_data():
    owner = register_approved_token(client, _email("owner"))
    _add_tx(owner, 250)
    wife_email = _email("wife")
    _invite(owner, wife_email, "editor")
    # Registering with the invited email: approved + joined at once.
    r = client.post("/auth/register",
                    json={"email": wife_email, "password": "secret123"})
    assert r.status_code == 200, r.text
    assert "access_token" in r.json(), r.json()
    wife = r.json()["access_token"]
    assert len(_txs(wife)) == 1  # sees owner's data
    _add_tx(wife, 80)            # editor writes into owner's data
    assert len(_txs(owner)) == 2
    state = client.get("/household", headers=_auth(wife)).json()
    assert state["role"] == "editor" and len(state["members"]) == 2


def test_viewer_reads_but_cannot_write():
    owner = register_approved_token(client, _email("owner"))
    _add_tx(owner, 60)
    viewer_email = _email("viewer")
    _invite(owner, viewer_email, "viewer")
    r = client.post("/auth/register",
                    json={"email": viewer_email, "password": "secret123"})
    viewer = r.json()["access_token"]
    assert len(_txs(viewer)) == 1
    r = client.post("/transactions", headers=_auth(viewer), json={
        "type": "expense", "category": "מזון", "amount": 5,
        "note": "", "date": "2026-12-02"})
    assert r.status_code == 403, r.text
    r = client.delete("/data/all", headers=_auth(viewer))
    assert r.status_code == 403, r.text
    # Own-account actions still work for a viewer.
    r = client.post("/auth/change-password", headers=_auth(viewer), json={
        "current_password": "secret123", "new_password": "secret456"})
    assert r.status_code == 200, r.text


def test_outsider_isolation_and_existing_user_accept_flow():
    owner = register_approved_token(client, _email("owner"))
    _add_tx(owner, 300)
    outsider = register_approved_token(client, _email("outsider"))
    assert _txs(outsider) == []
    # Existing account: invite waits until she accepts in Settings.
    wife_email = _email("wife2")
    wife = register_approved_token(client, wife_email)
    assert _txs(wife) == []
    _invite(owner, wife_email, "editor")
    assert _txs(wife) == []  # not joined yet
    state = client.get("/household", headers=_auth(wife)).json()
    assert len(state["waiting_invites"]) == 1
    invite_id = state["waiting_invites"][0]["id"]
    r = client.post(f"/household/invites/{invite_id}/accept",
                    headers=_auth(wife))
    assert r.status_code == 200, r.text
    assert len(_txs(wife)) == 1


def test_remove_member_and_leave_restore_isolation():
    owner = register_approved_token(client, _email("owner"))
    _add_tx(owner, 120)
    wife_email = _email("wife3")
    _invite(owner, wife_email, "editor")
    wife = client.post("/auth/register", json={
        "email": wife_email, "password": "secret123"}).json()["access_token"]
    assert len(_txs(wife)) == 1
    members = client.get("/household", headers=_auth(owner)).json()["members"]
    wife_id = next(m["user_id"] for m in members if not m["is_me"])
    r = client.delete(f"/household/members/{wife_id}", headers=_auth(owner))
    assert r.status_code == 200, r.text
    assert _txs(wife) == []          # back to her own empty household
    assert len(_txs(owner)) == 1     # owner data untouched
    # Role change + leave.
    _invite(owner, wife_email, "viewer")
    state = client.get("/household", headers=_auth(wife)).json()
    invite_id = state["waiting_invites"][0]["id"]
    client.post(f"/household/invites/{invite_id}/accept", headers=_auth(wife))
    r = client.patch(f"/household/members/{wife_id}",
                     headers=_auth(owner), json={"role": "editor"})
    assert r.status_code == 200, r.text
    r = client.post("/household/leave", headers=_auth(wife))
    assert r.status_code == 200, r.text
    assert _txs(wife) == []


def test_backup_scoped_to_household_and_non_owner_cannot_invite():
    owner = register_approved_token(client, _email("owner"))
    _add_tx(owner, 90)
    wife_email = _email("wife4")
    _invite(owner, wife_email, "editor")
    wife = client.post("/auth/register", json={
        "email": wife_email, "password": "secret123"}).json()["access_token"]
    r = client.get("/backup/export", headers=_auth(wife))
    assert r.status_code == 200, r.text
    assert len(r.json()["data"]["transactions"]) == 1
    r = client.post("/household/invites", headers=_auth(wife),
                    json={"email": _email("x"), "role": "editor"})
    assert r.status_code == 403, r.text


def _households(token, household_id=None):
    r = client.get("/households", headers=_auth(token, household_id))
    assert r.status_code == 200, r.text
    return r.json()


def _own_and_shared(token):
    payload = _households(token)
    own = next(h for h in payload["households"] if h["is_own"])
    shared = next(h for h in payload["households"] if not h["is_own"])
    return payload, own, shared


def _wife_joined(owner, role="editor"):
    wife_email = _email("wife-multi")
    _invite(owner, wife_email, role)
    r = client.post("/auth/register",
                    json={"email": wife_email, "password": "secret123"})
    assert r.status_code == 200 and "access_token" in r.json(), r.text
    return wife_email, r.json()["access_token"]


def test_wife_switches_shared_and_own_isolation_both_ways():
    owner_email = _email("owner")
    owner = register_approved_token(client, owner_email)
    _add_tx(owner, 250)
    _, wife = _wife_joined(owner)
    # Auto-join added the shared membership; her own household exists.
    payload, own, shared = _own_and_shared(wife)
    assert len(payload["households"]) == 2
    assert own["name"] == "שלי" and own["role"] == "owner"
    assert shared["name"] == "התקציב שלנו" and shared["role"] == "editor"
    assert shared["owner_name"] == owner_email.split("@")[0]
    # No header: default is the shared household (existing behavior).
    assert payload["active_household_id"] == shared["id"]
    me = client.get("/auth/me", headers=_auth(wife)).json()
    assert len(me["households"]) == 2
    assert me["active_household_id"] == shared["id"]
    assert [t["amount"] for t in _txs(wife)] == [250]
    # Write in her own workspace: invisible in shared and to owner.
    _add_tx(wife, 33, own["id"])
    assert [t["amount"] for t in _txs(wife, own["id"])] == [33]
    assert [t["amount"] for t in _txs(wife, shared["id"])] == [250]
    assert len(_txs(owner)) == 1
    # Write in shared via header: invisible in her own workspace.
    _add_tx(wife, 80, shared["id"])
    assert len(_txs(owner)) == 2
    assert [t["amount"] for t in _txs(wife, own["id"])] == [33]
    # Household state is scoped to the active workspace.
    state = client.get("/household", headers=_auth(wife, own["id"])).json()
    assert state["is_own"] is True and state["name"] == "שלי"
    assert state["active_household_id"] == own["id"]
    assert len(state["members"]) == 1 and len(state["households"]) == 2
    state = client.get("/household",
                       headers=_auth(wife, shared["id"])).json()
    assert state["is_own"] is False and len(state["members"]) == 2
    # Backup export follows the active workspace too.
    r = client.get("/backup/export", headers=_auth(wife, own["id"]))
    assert len(r.json()["data"]["transactions"]) == 1
    r = client.get("/backup/export", headers=_auth(wife, shared["id"]))
    assert len(r.json()["data"]["transactions"]) == 2


def test_invalid_header_403_on_data_and_fallback_on_recovery():
    owner = register_approved_token(client, _email("owner"))
    _add_tx(owner, 10)
    wife_email, wife = _wife_joined(owner)
    _, own, shared = _own_and_shared(wife)
    outsider = register_approved_token(client, _email("outsider"))
    outsider_house = _households(outsider)["households"][0]["id"]
    for bad in (outsider_house, 999999999, "abc"):
        r = client.get("/transactions?month=2026-12",
                       headers=_auth(wife, bad))
        assert r.status_code == 403, (bad, r.text)
        r = client.get("/household", headers=_auth(wife, bad))
        assert r.status_code == 403, (bad, r.text)
        # Recovery endpoints fall back to the default (shared).
        payload = _households(wife, bad)
        assert payload["active_household_id"] == shared["id"]
        me = client.get("/auth/me", headers=_auth(wife, bad))
        assert me.status_code == 200, me.text
        assert me.json()["active_household_id"] == shared["id"]
    # Invite accept/decline work regardless of a stale header, and a
    # member of another household can be invited (but not twice here).
    r = client.post("/household/invites", headers=_auth(owner),
                    json={"email": wife_email, "role": "editor"})
    assert r.status_code == 400, r.text  # already member of active
    owner2 = register_approved_token(client, _email("owner2"))
    _invite(owner2, wife_email, "viewer")
    state = client.get("/household", headers=_auth(wife)).json()
    assert len(state["waiting_invites"]) == 1
    invite_id = state["waiting_invites"][0]["id"]
    r = client.post(f"/household/invites/{invite_id}/accept",
                    headers=_auth(wife, 999999999))
    assert r.status_code == 200, r.text
    assert len(_households(wife)["households"]) == 3
    owner3 = register_approved_token(client, _email("owner3"))
    _invite(owner3, wife_email, "editor")
    state = client.get("/household", headers=_auth(wife)).json()
    invite_id = state["waiting_invites"][0]["id"]
    r = client.post(f"/household/invites/{invite_id}/decline",
                    headers=_auth(wife, "stale"))
    assert r.status_code == 200, r.text
    assert len(_households(wife)["households"]) == 3


def test_viewer_in_shared_but_owner_in_own_writes_own():
    owner = register_approved_token(client, _email("owner"))
    _add_tx(owner, 60)
    _, viewer = _wife_joined(owner, role="viewer")
    _, own, shared = _own_and_shared(viewer)
    assert shared["role"] == "viewer" and own["role"] == "owner"
    r = client.post("/transactions", headers=_auth(viewer, shared["id"]),
                    json={"type": "expense", "category": "מזון",
                          "amount": 5, "note": "", "date": "2026-12-02"})
    assert r.status_code == 403, r.text
    _add_tx(viewer, 44, own["id"])  # owner in her own workspace
    assert [t["amount"] for t in _txs(viewer, own["id"])] == [44]
    assert len(_txs(owner)) == 1
    # Delete-all is scoped/blocked per active workspace as well.
    r = client.delete("/data/all", headers=_auth(viewer, shared["id"]))
    assert r.status_code == 403, r.text
    r = client.delete("/data/all", headers=_auth(viewer, own["id"]))
    assert r.status_code == 200, r.text
    assert _txs(viewer, own["id"]) == []
    assert len(_txs(owner)) == 1


def test_rename_household_owner_of_active_only():
    owner = register_approved_token(client, _email("owner"))
    _, wife = _wife_joined(owner)
    _, own, shared = _own_and_shared(wife)
    r = client.patch("/household/name", headers=_auth(owner),
                     json={"name": "  הבית שלנו  "})
    assert r.status_code == 200, r.text
    assert r.json()["name"] == "הבית שלנו"  # trimmed
    _, _, shared_after = _own_and_shared(wife)
    assert shared_after["name"] == "הבית שלנו"  # wife sees custom name
    # Non-owner of the active (shared) household cannot rename it.
    r = client.patch("/household/name", headers=_auth(wife, shared["id"]),
                     json={"name": "שם אחר"})
    assert r.status_code == 403, r.text
    # But she can rename her own.
    r = client.patch("/household/name", headers=_auth(wife, own["id"]),
                     json={"name": "האישי שלי"})
    assert r.status_code == 200, r.text
    assert r.json()["name"] == "האישי שלי" and r.json()["is_own"] is True
    for bad in ("   ", "x" * 61):
        r = client.patch("/household/name", headers=_auth(owner),
                         json={"name": bad})
        assert r.status_code == 422, r.text


def test_leave_and_remove_delete_only_that_membership():
    owner = register_approved_token(client, _email("owner"))
    _add_tx(owner, 120)
    _, wife = _wife_joined(owner)
    _, own, shared = _own_and_shared(wife)
    _add_tx(wife, 21, own["id"])
    # Owner cannot leave their own household.
    r = client.post("/household/leave", headers=_auth(owner))
    assert r.status_code == 400, r.text
    # Wife leaves shared (default active): own workspace + data remain.
    r = client.post("/household/leave", headers=_auth(wife))
    assert r.status_code == 200, r.text
    assert r.json()["active_household_id"] == own["id"]
    assert [h["id"] for h in _households(wife)["households"]] == [own["id"]]
    assert [t["amount"] for t in _txs(wife)] == [21]
    assert len(_txs(owner)) == 1
    # Re-join, then owner removes her: same, only that row is deleted,
    # and her stale shared header recovers via /households fallback.
    wife_email = client.get("/auth/me", headers=_auth(wife)).json()["email"]
    _invite(owner, wife_email, "editor")
    state = client.get("/household", headers=_auth(wife)).json()
    invite_id = state["waiting_invites"][0]["id"]
    client.post(f"/household/invites/{invite_id}/accept",
                headers=_auth(wife))
    assert len(_households(wife)["households"]) == 2
    members = client.get("/household", headers=_auth(owner)).json()["members"]
    wife_id = next(m["user_id"] for m in members if not m["is_me"])
    r = client.delete(f"/household/members/{wife_id}", headers=_auth(owner))
    assert r.status_code == 200, r.text
    payload = _households(wife, shared["id"])  # stale header: fallback
    assert payload["active_household_id"] == own["id"]
    assert [t["amount"] for t in _txs(wife)] == [21]
    r = client.get("/transactions?month=2026-12",
                   headers=_auth(wife, shared["id"]))
    assert r.status_code == 403, r.text


def test_sqlite_migration_old_unique_and_backfill_own():
    """Old DB: unique(user_id), wife member of shared only while her
    personal household exists without a membership row."""
    import tempfile

    from sqlalchemy import create_engine, text

    from app.core.database import (_backfill_households,
                                   _migrate_household_member_unique)
    eng = create_engine(f"sqlite:///{tempfile.mktemp(suffix='.db')}")
    with eng.begin() as conn:
        conn.execute(text("CREATE TABLE users (id INTEGER PRIMARY KEY, "
                          "email VARCHAR)"))
        conn.execute(text("CREATE TABLE households (id INTEGER PRIMARY KEY, "
                          "owner_id INTEGER, created_at DATETIME)"))
        conn.execute(text(
            "CREATE TABLE household_members (id INTEGER PRIMARY KEY, "
            "household_id INTEGER NOT NULL, user_id INTEGER NOT NULL, "
            "role VARCHAR NOT NULL, created_at DATETIME, "
            "CONSTRAINT uq_household_member_user UNIQUE (user_id))"))
        conn.execute(text("INSERT INTO users VALUES (1, 'a@x.com'), "
                          "(2, 'b@x.com'), (3, 'c@x.com')"))
        conn.execute(text("INSERT INTO households (id, owner_id) VALUES "
                          "(10, 1), (11, 2)"))
        conn.execute(text("INSERT INTO household_members "
                          "(id, household_id, user_id, role) VALUES "
                          "(1, 10, 1, 'owner'), (2, 10, 2, 'editor')"))
    _migrate_household_member_unique(eng)
    _backfill_households(eng)
    _migrate_household_member_unique(eng)  # idempotent
    _backfill_households(eng)
    with eng.begin() as conn:
        rows = conn.execute(text(
            "SELECT id, household_id, user_id, role FROM household_members "
            "ORDER BY household_id, user_id")).fetchall()
        # Rows preserved; wife backfilled into her own (11); user 3 got
        # a brand-new own household + owner membership.
        assert (1, 10, 1, "owner") in rows
        assert (2, 10, 2, "editor") in rows
        assert any(r[1:] == (11, 2, "owner") for r in rows)
        assert any(r[2:] == (3, "owner") for r in rows)
        # Multi-membership now allowed, duplicate pair still rejected.
        conn.execute(text("INSERT INTO households (id, owner_id) "
                          "VALUES (99, 1)"))
        conn.execute(text("INSERT INTO household_members "
                          "(household_id, user_id, role) "
                          "VALUES (99, 2, 'viewer')"))
    try:
        with eng.begin() as conn:
            conn.execute(text("INSERT INTO household_members "
                              "(household_id, user_id, role) "
                              "VALUES (99, 2, 'editor')"))
        raise AssertionError("duplicate (household, user) should fail")
    except Exception:
        pass
    eng.dispose()


def test_duplicate_merge_keeps_multiple_memberships():
    import tempfile

    from sqlalchemy import create_engine, text

    from app.core.database import _merge_duplicate_users
    eng = create_engine(f"sqlite:///{tempfile.mktemp(suffix='.db')}")
    with eng.begin() as conn:
        conn.execute(text("CREATE TABLE users (id INTEGER PRIMARY KEY, "
                          "email VARCHAR)"))
        conn.execute(text("CREATE TABLE households (id INTEGER PRIMARY KEY, "
                          "owner_id INTEGER, name VARCHAR, "
                          "created_at DATETIME)"))
        conn.execute(text(
            "CREATE TABLE household_members (id INTEGER PRIMARY KEY, "
            "household_id INTEGER NOT NULL, user_id INTEGER NOT NULL, "
            "role VARCHAR NOT NULL, created_at DATETIME, "
            "CONSTRAINT uq_household_member_household_user "
            "UNIQUE (household_id, user_id))"))
        conn.execute(text(
            "CREATE TABLE household_invites (id INTEGER PRIMARY KEY, "
            "household_id INTEGER, email VARCHAR, role VARCHAR, "
            "status VARCHAR, invited_by INTEGER, created_at DATETIME)"))
        conn.execute(text("INSERT INTO users VALUES (1, 'Dup@x.com'), "
                          "(2, 'dup@x.com'), (3, 'c@x.com')"))
        conn.execute(text("INSERT INTO households (id, owner_id) VALUES "
                          "(10, 1), (11, 2), (13, 3)"))
        conn.execute(text(
            "INSERT INTO household_members (household_id, user_id, role) "
            "VALUES (10, 1, 'owner'), (11, 2, 'owner'), "
            "(10, 2, 'editor'), (13, 2, 'viewer')"))
    _merge_duplicate_users(eng)
    with eng.connect() as conn:
        assert conn.execute(text("SELECT id FROM users ORDER BY id")
                            ).fetchall() == [(1,), (3,)]
        rows = conn.execute(text(
            "SELECT household_id, role FROM household_members "
            "WHERE user_id = 1 ORDER BY household_id")).fetchall()
        # Keeper's own wins in 10; dup's memberships in 11/13 kept.
        assert rows == [(10, "owner"), (11, "owner"), (13, "viewer")]
        assert conn.execute(text(
            "SELECT owner_id FROM households WHERE id = 11")
        ).scalar() == 1
    eng.dispose()

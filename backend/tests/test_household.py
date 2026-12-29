"""Household sharing: editor/viewer, invites, isolation, removal."""
import uuid

from fastapi.testclient import TestClient

from app.main import app
from tests.approval_helpers import register_approved_token

client = TestClient(app)


def _email(tag):
    return f"{tag}-{uuid.uuid4().hex[:8]}@example.com"


def _auth(token):
    return {"Authorization": f"Bearer {token}"}


def _add_tx(token, amount=100):
    r = client.post("/transactions", headers=_auth(token), json={
        "type": "expense", "category": "מזון", "subcategory": "סופר",
        "amount": amount, "note": "בדיקה", "date": "2026-12-01"})
    assert r.status_code == 200, r.text
    return r.json()


def _txs(token):
    r = client.get("/transactions?month=2026-12", headers=_auth(token))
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

"""Delete own account permanently: data, households, confirmation."""
import uuid

from fastapi.testclient import TestClient

from app.main import app
from tests.approval_helpers import register_approved_token

client = TestClient(app)


def _email(tag):
    return f"{tag}-{uuid.uuid4().hex[:8]}@example.com"


def _auth(token):
    return {"Authorization": f"Bearer {token}"}


def test_delete_account_removes_everything_and_can_reregister():
    email = _email("gone")
    token = register_approved_token(client, email)
    r = client.post("/transactions", headers=_auth(token), json={
        "type": "expense", "category": "מזון", "subcategory": "סופר",
        "amount": 50, "note": "x", "date": "2026-12-01"})
    assert r.status_code == 200, r.text
    # Wrong confirmation is refused, account intact.
    r = client.post("/auth/delete-account", headers=_auth(token),
                    json={"email": email, "confirmation": "כן"})
    assert r.status_code == 400
    r = client.post("/auth/delete-account", headers=_auth(token),
                    json={"email": "other@example.com", "confirmation": "מחק"})
    assert r.status_code == 400
    # Correct confirmation deletes; token stops working.
    r = client.post("/auth/delete-account", headers=_auth(token),
                    json={"email": email, "confirmation": "מחק"})
    assert r.status_code == 200, r.text
    assert client.get("/auth/me", headers=_auth(token)).status_code == 401
    # Same email can register again (fresh account).
    token2 = register_approved_token(client, email)
    txs = client.get("/transactions?month=2026-12",
                     headers=_auth(token2)).json()
    assert txs == []


def test_member_deleting_leaves_owner_household_intact():
    owner_email, member_email = _email("owner"), _email("member")
    owner = register_approved_token(client, owner_email)
    client.post("/household/invites", headers=_auth(owner),
                json={"email": member_email, "role": "editor"})
    member = register_approved_token(client, member_email)
    r = client.post("/auth/delete-account", headers=_auth(member),
                    json={"email": member_email, "confirmation": "מחק"})
    assert r.status_code == 200, r.text
    assert client.get("/auth/me", headers=_auth(owner)).status_code == 200

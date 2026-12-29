"""Test helpers for the registration-approval flow.

New accounts are pending until approved, so tests that just need a
working user approve directly in the DB (the admin flow itself is
covered in test_user_approval.py).
"""
from app.core.database import SessionLocal
from app.domain.models import User


def approve_email(email):
    session = SessionLocal()
    try:
        user = (session.query(User)
                .filter_by(email=email.strip().lower()).first())
        assert user is not None, email
        user.status = "approved"
        session.commit()
    finally:
        session.close()


def register_approved_token(client, email, password="password123"):
    r = client.post("/auth/register",
                    json={"email": email, "password": password})
    assert r.status_code == 200, r.text
    if "access_token" in r.json():
        return r.json()["access_token"]
    approve_email(email)
    r = client.post("/auth/login",
                    data={"username": email, "password": password})
    assert r.status_code == 200, r.text
    return r.json()["access_token"]

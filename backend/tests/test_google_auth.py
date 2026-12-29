"""Google sign-in + email case-insensitivity.

Token verification is mocked at the router boundary; the real verifier
(services/google_auth) talks to Google's tokeninfo endpoint.
"""
import os
import tempfile
import uuid

os.environ.setdefault("DATABASE_URL", f"sqlite:///{tempfile.mktemp(suffix='.db')}")
from fastapi.testclient import TestClient

from app.main import app
from approval_helpers import approve_email
from app.routers import auth as auth_router
from app.services.google_auth import GoogleAuthError

c = TestClient(app)


import pytest


@pytest.fixture(autouse=True)
def clear_auth_rate_limit():
    """All tests share one client IP; reset the auth limiter so the
    suite-wide register/login count does not 429 these tests."""
    c.get('/health')
    node = app.middleware_stack
    while node is not None:
        if hasattr(node, 'hits'):
            node.hits.clear()
        node = getattr(node, 'app', None)
    yield


def unique_email():
    return f"g-{uuid.uuid4().hex[:8]}@test.com"


def test_email_case_insensitive():
    email = unique_email()
    mixed = email.replace("g-", "G-", 1).replace("@test.com", "@Test.COM")
    r = c.post('/auth/register', json={'email': mixed, 'password': 'password123'})
    assert r.status_code == 200
    approve_email(email)  # new accounts wait for admin approval
    # Login with the all-lowercase spelling finds the same account.
    r = c.post('/auth/login', data={'username': email, 'password': 'password123'})
    assert r.status_code == 200
    # Registering the lowercase spelling again is a duplicate.
    r = c.post('/auth/register', json={'email': email, 'password': 'password123'})
    assert r.status_code == 400


def test_google_login_existing_user(monkeypatch):
    email = unique_email()
    c.post('/auth/register', json={'email': email, 'password': 'password123'})
    approve_email(email)
    monkeypatch.setenv("GOOGLE_CLIENT_ID", "test-client-id")
    # Google returns the email with different casing: same account.
    monkeypatch.setattr(auth_router, "verify_google_credential",
                        lambda credential, client_id: (email.upper(), None))
    r = c.post('/auth/google', json={'credential': 'fake-id-token-123'})
    assert r.status_code == 200
    assert r.json()['email'] == email
    headers = {'Authorization': 'Bearer ' + r.json()['access_token']}
    assert c.get('/transactions', headers=headers).status_code == 200


def test_google_login_creates_new_user_once(monkeypatch):
    email = unique_email()
    monkeypatch.setenv("GOOGLE_CLIENT_ID", "test-client-id")
    monkeypatch.setattr(auth_router, "verify_google_credential",
                        lambda credential, client_id: (email, None))
    # A brand-new Google account is pending: no token until approved,
    # and retrying does not create a duplicate user.
    first = c.post('/auth/google', json={'credential': 'fake-id-token-123'})
    assert first.status_code == 403
    second = c.post('/auth/google', json={'credential': 'fake-id-token-123'})
    assert second.status_code == 403
    from app.core.database import SessionLocal
    from app.domain.models import User
    session = SessionLocal()
    rows = session.query(User).filter_by(email=email).all()
    session.close()
    assert len(rows) == 1 and rows[0].status == "pending"
    approve_email(email)
    third = c.post('/auth/google', json={'credential': 'fake-id-token-123'})
    assert third.status_code == 200 and third.json()['email'] == email


def test_google_login_unconfigured_and_invalid(monkeypatch):
    monkeypatch.setenv("GOOGLE_CLIENT_ID", "")
    assert c.get('/auth/config').json()['google_client_id'] is None
    r = c.post('/auth/google', json={'credential': 'fake-id-token-123'})
    assert r.status_code == 503

    monkeypatch.setenv("GOOGLE_CLIENT_ID", "test-client-id")
    assert c.get('/auth/config').json()['google_client_id'] == "test-client-id"

    def reject(credential, client_id):
        raise GoogleAuthError("invalid token")
    monkeypatch.setattr(auth_router, "verify_google_credential", reject)
    r = c.post('/auth/google', json={'credential': 'fake-id-token-123'})
    assert r.status_code == 401


def test_google_name_stored_and_returned(monkeypatch):
    email = unique_email()
    monkeypatch.setenv("GOOGLE_CLIENT_ID", "test-client-id")
    monkeypatch.setattr(auth_router, "verify_google_credential",
                        lambda credential, client_id: (email, "אשר לדוגמה"))
    # Pending first, but the name is already stored.
    assert c.post('/auth/google', json={'credential': 'fake-id-token-123'}).status_code == 403
    approve_email(email)
    r = c.post('/auth/google', json={'credential': 'fake-id-token-123'})
    assert r.status_code == 200 and r.json()['name'] == "אשר לדוגמה"
    headers = {'Authorization': 'Bearer ' + r.json()['access_token']}
    me = c.get('/auth/me', headers=headers).json()
    assert me['name'] == "אשר לדוגמה" and me['email'] == email
    # A later Google sign-in refreshes the display name.
    monkeypatch.setattr(auth_router, "verify_google_credential",
                        lambda credential, client_id: (email, "שם חדש"))
    r = c.post('/auth/google', json={'credential': 'fake-id-token-123'})
    assert r.json()['name'] == "שם חדש"

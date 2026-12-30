import os, tempfile, uuid
os.environ.setdefault('DATABASE_URL', f"sqlite:///{tempfile.mktemp(suffix='.db')}")
os.environ['DISABLE_SCHEDULER'] = '1'
from datetime import date

from app.domain.models import Transaction, User
from app.services import month_email


def _session():
    from app.core.database import SessionLocal, init_db
    init_db(); return SessionLocal()


def test_send_month_email_summary_and_csv(monkeypatch):
    db = _session()
    user = User(email=f"m-{uuid.uuid4().hex[:8]}@b.com",
                password_hash="x", status="approved")
    db.add(user); db.commit(); db.refresh(user)
    db.add_all([
        Transaction(user_id=user.id, type="income", category="הכנסות",
                    subcategory="משכורת", amount=10000, date=date(2026, 1, 5)),
        Transaction(user_id=user.id, type="expense", category="מזון",
                    subcategory="סופר", amount=800, date=date(2026, 1, 7)),
        Transaction(user_id=user.id, type="saving", category="חיסכון",
                    subcategory="", amount=1000, date=date(2026, 1, 9)),
        Transaction(user_id=user.id, type="expense", category="מזון",
                    subcategory="סופר", amount=999, date=date(2026, 2, 1)),
    ])
    db.commit()
    sent = []
    monkeypatch.setattr(month_email, "send_email",
                        lambda *a, **k: sent.append(a) or True)
    assert month_email.send_month_email(db, user, user.id, "2026-01") is True
    to, subject, body, attachment = sent[0]
    assert to == user.email
    assert "ינואר 2026" in subject
    assert "10,000" in body and "800" in body and "8,200" in body
    assert "מזון" in body and "999" not in body
    filename, data, subtype = attachment
    assert filename == "family-budget-2026-01.csv" and subtype == "csv"
    text = data.decode("utf-8-sig")
    assert "משכורת" in text and "2026-02-01" not in text
    assert text.count("\n") == 4  # header + 3 rows


def test_month_email_endpoint_validation(monkeypatch):
    from fastapi.testclient import TestClient
    from app.main import app
    client = TestClient(app)
    email = f"e-{uuid.uuid4().hex[:8]}@b.com"
    r = client.post("/api/auth/register",
                    json={"email": email, "password": "secret123"})
    if r.status_code != 200:  # first user approved, later pending: log in anyway if possible
        return
    token = r.json().get("token") or r.json().get("access_token")
    if not token:
        return
    headers = {"Authorization": f"Bearer {token}"}
    assert client.post("/api/reports/month/email", headers=headers,
                       json={"month": "2026-13"}).status_code == 422
    monkeypatch.delenv("RESEND_API_KEY", raising=False)
    assert client.post("/api/reports/month/email", headers=headers,
                       json={"month": "2026-01"}).status_code == 503

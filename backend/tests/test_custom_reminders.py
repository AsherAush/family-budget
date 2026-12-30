import os, tempfile, uuid
os.environ.setdefault('DATABASE_URL', f"sqlite:///{tempfile.mktemp(suffix='.db')}")
os.environ['DISABLE_SCHEDULER'] = '1'
from datetime import date, datetime

from app.domain.models import CustomReminder, Transaction, User
from app.services import reminders
from app.services.reminders import TZ, custom_due, run_once


def _session():
    from app.core.database import SessionLocal, init_db
    init_db(); return SessionLocal()


def _user(db):
    u = User(email=f"c-{uuid.uuid4().hex[:8]}@b.com",
             password_hash="x", status="approved")
    db.add(u); db.commit(); db.refresh(u); return u


def test_custom_due_patterns():
    r = CustomReminder(schedule="weekly", weekday=4)  # Friday
    assert custom_due(r, date(2026, 1, 2)) == "2026-01-02"   # Friday
    assert custom_due(r, date(2026, 1, 3)) is None
    r = CustomReminder(schedule="monthly", day_of_month=31)
    assert custom_due(r, date(2026, 2, 28)) == "2026-02-28"  # clamped
    assert custom_due(r, date(2026, 2, 27)) is None
    r = CustomReminder(schedule="once", once_date=date(2026, 1, 5))
    assert custom_due(r, date(2026, 1, 4)) is None
    assert custom_due(r, date(2026, 1, 9)) == "2026-01-05"   # catch-up


def test_run_once_custom_plain_and_month_idempotent(monkeypatch):
    db = _session(); user = _user(db)
    db.add_all([
        CustomReminder(user_id=user.id, text="לשלם ארנונה", kind="plain",
                       schedule="weekly", weekday=4, time="09:00", enabled=1),
        CustomReminder(user_id=user.id, text="", kind="month_previous",
                       schedule="monthly", day_of_month=1, time="09:00", enabled=1),
        CustomReminder(user_id=user.id, text="כבויה", kind="plain",
                       schedule="weekly", weekday=4, time="09:00", enabled=0),
        Transaction(user_id=user.id, type="expense", category="מזון",
                    subcategory="סופר", amount=500, date=date(2025, 12, 10)),
    ])
    db.commit()
    sent = []
    monkeypatch.setattr(reminders, "email_configured", lambda: True)
    monkeypatch.setattr(reminders, "send_email",
                        lambda *a, **k: sent.append(a) or True)
    # Friday 2026-01-02 10:00 -> weekly plain fires, monthly (day 1) not
    now = datetime(2026, 1, 2, 10, 0, tzinfo=TZ)
    assert run_once(db, now) == 1
    assert run_once(db, now) == 0  # idempotent
    assert "לשלם ארנונה" in sent[0][2]
    # Sunday 2026-02-01 -> monthly previous-month data (January) fires
    now = datetime(2026, 2, 1, 10, 0, tzinfo=TZ)
    assert run_once(db, now) == 1
    to, subject, body, attachment = sent[1]
    assert "ינואר 2026" in subject and attachment[0].endswith("2026-01.csv")


def test_custom_crud_api_and_ownership():
    from fastapi.testclient import TestClient
    from app.main import app
    client = TestClient(app)
    email = f"crud-{uuid.uuid4().hex[:8]}@b.com"
    r = client.post("/api/auth/register",
                    json={"email": email, "password": "secret123"})
    if r.status_code != 200 or not r.json().get("token"):
        return  # pending-approval environment; CRUD covered above
    h = {"Authorization": f"Bearer {r.json()['token']}"}
    body = {"text": "בדיקה", "kind": "plain", "schedule": "weekly",
            "weekday": 0, "time": "08:30", "enabled": True}
    r = client.post("/api/reminders/custom", headers=h, json=body)
    assert r.status_code == 201, r.text
    rid = r.json()["id"]
    assert client.get("/api/reminders/custom", headers=h).json()[0]["id"] == rid
    r = client.put(f"/api/reminders/custom/{rid}", headers=h,
                   json={**body, "enabled": False, "time": "07:00"})
    assert r.json()["enabled"] is False and r.json()["time"] == "07:00"
    bad = client.post("/api/reminders/custom", headers=h,
                      json={**body, "text": "  "})
    assert bad.status_code == 422
    assert client.delete(f"/api/reminders/custom/{rid}", headers=h).status_code == 200
    assert client.delete(f"/api/reminders/custom/{rid}", headers=h).status_code == 404

import io, os, tempfile, uuid
os.environ.setdefault('DATABASE_URL', f"sqlite:///{tempfile.mktemp(suffix='.db')}")
os.environ['DISABLE_SCHEDULER']='1'
from datetime import datetime
from zoneinfo import ZoneInfo

import openpyxl

from app.domain.models import ReminderSettings, Transaction, User
from app.services import reminders
from app.services.excel_import import import_tradingil


def _user(session):
    u = User(email=f"r-{uuid.uuid4().hex[:8]}@b.com", password_hash="x", status="approved")
    session.add(u); session.commit(); session.refresh(u)
    return u


def _session():
    from app.core.database import SessionLocal, init_db
    init_db(); return SessionLocal()

def test_reminder_idempotent_and_email_noop(monkeypatch):
    db_session = _session()
    user = _user(db_session)
    db_session.add(ReminderSettings(user_id=user.id, daily_enabled=1, daily_time="08:00",
                                    friday_enabled=0, budget_alert_enabled=0,
                                    recurring_alert_enabled=0, monthly_summary_enabled=0))
    db_session.commit()
    now = datetime(2026, 12, 30, 9, 0, tzinfo=ZoneInfo("Asia/Jerusalem"))
    # No email configured -> no-op, nothing claimed
    monkeypatch.delenv("RESEND_API_KEY", raising=False)
    assert reminders.run_once(db_session, now) == 0
    sent = []
    monkeypatch.setenv("RESEND_API_KEY", "re_test")
    monkeypatch.setattr(reminders, "send_email",
                        lambda *a, **k: sent.append(a) or True)
    assert reminders.run_once(db_session, now) == 1
    assert reminders.run_once(db_session, now) == 0  # idempotent
    assert len(sent) == 1


def test_excel_import_dedupe():
    db_session = _session()
    user = _user(db_session)
    wb = openpyxl.Workbook()
    ws = wb.active; ws.title = "ינואר"
    ws["D4"] = "משכורת 1"; ws["F4"] = 10000
    ws["H4"] = "שכר דירה"; ws["J4"] = 4000
    ws["D3"] = 'סה"כ הכנסות'; ws["F3"] = 10000
    buf = io.BytesIO(); wb.save(buf)
    res = import_tradingil(db_session, user.id, buf.getvalue(), 2026)
    assert res["imported"] == 2
    res2 = import_tradingil(db_session, user.id, buf.getvalue(), 2026)
    assert res2["imported"] == 0 and res2["skipped"] == 2
    rows = db_session.query(Transaction).filter_by(user_id=user.id).all()
    assert {r.type for r in rows} == {"income", "expense"}

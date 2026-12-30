"""Email reminders: per-user settings, due-check, idempotent sends.

Scheduler is a daemon thread ticking every minute (Asia/Jerusalem).
Render free tier sleeps when idle, so a reminder fires on the first
tick after wake if its time already passed that day (catch-up), and
ReminderLog guarantees at most one send per user/kind/period.
"""
import json, os, threading, time
from calendar import monthrange
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

from ..domain.models import (Budget, CustomReminder, RecurringRule, ReminderLog,
                             ReminderSettings, Transaction, User)
from .backup import export_backup
from .mailer import email_configured, send_email
from .month_email import month_email_payload

TZ = ZoneInfo("Asia/Jerusalem")
FIELDS = ("daily_enabled","daily_time","friday_enabled","friday_time",
          "budget_alert_enabled","recurring_alert_enabled",
          "monthly_summary_enabled","income_alert_enabled",
          "backup_enabled","backup_weekday","backup_time")

def get_or_create_settings(session, user_id):
    row = session.query(ReminderSettings).filter_by(user_id=user_id).first()
    if not row:
        row = ReminderSettings(user_id=user_id)
        session.add(row); session.commit(); session.refresh(row)
    return row

def settings_out(row):
    out = {f: getattr(row, f) for f in FIELDS}
    for f in FIELDS:
        if f.endswith("_enabled"):
            out[f] = bool(out[f])
    out["email_configured"] = email_configured()
    return out

def _due(now, hhmm):
    try:
        h, m = (int(x) for x in str(hhmm).split(":"))
    except Exception:
        return False
    return (now.hour, now.minute) >= (h, m)

def _money(v):
    return f"{v:,.0f} ₪"

def _month_rows(session, user_id, month):
    return [t for t in session.query(Transaction).filter_by(user_id=user_id).all()
            if t.date.isoformat().startswith(month)]

def _totals(rows):
    t = {"income":0.0,"expense":0.0,"saving":0.0}
    for r in rows: t[r.type] = t.get(r.type,0)+r.amount
    return t

def _base():
    return os.getenv("APP_BASE_URL","").rstrip("/")

def _claim(session, user_id, kind, period):
    """Insert log row; False if already sent (unique constraint)."""
    if session.query(ReminderLog).filter_by(user_id=user_id, kind=kind, period_key=period).first():
        return False
    session.add(ReminderLog(user_id=user_id, kind=kind, period_key=period))
    try:
        session.commit(); return True
    except Exception:
        session.rollback(); return False

def _send(session, user, kind, period, subject, body, attachment=None):
    if not email_configured():
        return False
    if not _claim(session, user.id, kind, period):
        return False
    try:
        if send_email(user.email, subject, body, attachment):
            return True
    except Exception:
        pass
    # Roll back claim so a later tick can retry.
    session.query(ReminderLog).filter_by(user_id=user.id, kind=kind, period_key=period).delete()
    session.commit()
    return False

def send_backup_email(session, user, owner_id):
    data = json.dumps(export_backup(session, owner_id), ensure_ascii=False, indent=1).encode()
    return send_email(user.email, "גיבוי התקציב שלנו",
        "מצורף קובץ הגיבוי המלא של המערכת.\nאפשר לשחזר אותו בהגדרות ← גיבוי מלא ושחזור.\n" + _base(),
        ("family-budget-backup.json", data, "json"))

def notify_income(session, user, tx):
    """Immediate salary/income email if the user enabled it."""
    if tx.type != "income":
        return False
    row = session.query(ReminderSettings).filter_by(user_id=user.id).first()
    if not row or not row.income_alert_enabled:
        return False
    return _send(session, user, "income", f"tx-{tx.id}",
        "נכנסה הכנסה 💰",
        f"נרשמה הכנסה של {_money(tx.amount)} ({tx.subcategory or tx.category}) בתאריך {tx.date.isoformat()}.\n{_base()}")

def custom_due(reminder, today):
    """Period key if this custom reminder should fire today, else None.

    One-time reminders also fire late (catch-up after Render sleep);
    weekly/monthly only on their day, monthly clamped to month end.
    """
    if reminder.schedule == "once":
        if reminder.once_date and today >= reminder.once_date:
            return reminder.once_date.isoformat()
        return None
    if reminder.schedule == "weekly":
        return today.isoformat() if today.weekday() == reminder.weekday else None
    if reminder.schedule == "monthly":
        last = monthrange(today.year, today.month)[1]
        day = min(reminder.day_of_month or 1, last)
        return today.isoformat() if today.day == day else None
    return None

def _run_custom(session, user, now, today):
    sent = 0
    rows = (session.query(CustomReminder)
            .filter_by(user_id=user.id, enabled=1).all())
    for r in rows:
        period = custom_due(r, today)
        if not period or not _due(now, r.time):
            continue
        kind = f"custom-{r.id}"
        if r.kind in ("month_current", "month_previous"):
            month = today.isoformat()[:7]
            if r.kind == "month_previous":
                month = (today.replace(day=1) - timedelta(days=1)).isoformat()[:7]
            subject, body, attachment = month_email_payload(session, user.id, month)
            if r.text.strip():
                body = r.text.strip() + "\n\n" + body
            sent += _send(session, user, kind, period, subject, body, attachment)
        else:
            text = r.text.strip() or "תזכורת מהתקציב שלנו"
            sent += _send(session, user, kind, period,
                          "תזכורת — התקציב שלנו",
                          text + (f"\n{_base()}" if _base() else ""))
    return sent


def run_once(session, now=None):
    """Check every approved user; send whatever is due. Returns sent count."""
    now = now or datetime.now(TZ)
    today = now.date(); sent = 0
    if not email_configured():
        return 0
    users = session.query(User).filter(User.status == "approved").all()
    for user in users:
        sent += _run_custom(session, user, now, today)
        s = session.query(ReminderSettings).filter_by(user_id=user.id).first()
        if not s:
            continue
        owner = user.id  # reminders cover the user's own household data
        day = today.isoformat(); month = day[:7]
        if s.daily_enabled and _due(now, s.daily_time):
            rows = [t for t in _month_rows(session, owner, month) if t.date == today]
            sent += _send(session, user, "daily", day, "תזכורת יומית — עדכון תקציב",
                f"היום נרשמו {len(rows)} תנועות.\nכדאי לעדכן את הוצאות היום כדי שהתמונה תישאר מדויקת.\n{_base()}")
        if s.friday_enabled and today.weekday() == 4 and _due(now, s.friday_time):
            tot = _totals(_month_rows(session, owner, month))
            sent += _send(session, user, "friday", day, "תזכורת יום שישי — סיכום שבועי",
                f"שבת שלום! החודש עד כה: הכנסות {_money(tot['income'])}, הוצאות {_money(tot['expense'])}, חיסכון {_money(tot['saving'])}.\n"
                f"לפני שבת: לעדכן הוצאות, לבדוק מה מתקרב, ולסגור את השבוע.\n{_base()}")
        if s.budget_alert_enabled and _due(now, "09:00"):
            rows = _month_rows(session, owner, month)
            over = []
            for b in session.query(Budget).filter_by(user_id=owner).all():
                spent = sum(t.amount for t in rows if t.type=="expense" and t.category==b.category
                            and (not b.subcategory or (t.subcategory or "")==b.subcategory))
                if spent > b.monthly_limit:
                    over.append(f"{b.subcategory or b.category}: {_money(spent)} מתוך {_money(b.monthly_limit)}")
            if over:
                sent += _send(session, user, "budget", day, "חריגה מתקציב ⚠️",
                    "חרגת מהתקציב החודשי:\n" + "\n".join(over) + f"\n{_base()}")
        if s.recurring_alert_enabled and _due(now, "09:00"):
            soon = []
            for r in session.query(RecurringRule).filter_by(user_id=owner, active=1).all():
                last = monthrange(today.year, today.month)[1]
                due = date(today.year, today.month, min(r.day_of_month, last))
                if due < today:
                    y, m = (today.year+1,1) if today.month==12 else (today.year, today.month+1)
                    due = date(y, m, min(r.day_of_month, monthrange(y,m)[1]))
                if 0 <= (due-today).days <= 2:
                    soon.append(f"{r.note or r.subcategory or r.category}: {_money(r.amount)} ב־{due.isoformat()}")
            if soon:
                sent += _send(session, user, "recurring", day, "תשלום קבוע מתקרב",
                    "בימים הקרובים:\n" + "\n".join(soon) + f"\n{_base()}")
        if s.monthly_summary_enabled and today.day == 1 and _due(now, "09:00"):
            prev = (today.replace(day=1) - timedelta(days=1)).isoformat()[:7]
            tot = _totals(_month_rows(session, owner, prev))
            net = tot["income"]-tot["expense"]-tot["saving"]
            sent += _send(session, user, "monthly", prev, f"סיכום חודש {prev}",
                f"הכנסות {_money(tot['income'])}, הוצאות {_money(tot['expense'])}, חיסכון {_money(tot['saving'])}, נטו {_money(net)}.\n{_base()}")
        if s.backup_enabled and today.weekday() == s.backup_weekday and _due(now, s.backup_time):
            if email_configured() and _claim(session, user.id, "backup", day):
                try:
                    if send_backup_email(session, user, owner): sent += 1
                    else: raise RuntimeError
                except Exception:
                    session.query(ReminderLog).filter_by(user_id=user.id, kind="backup", period_key=day).delete()
                    session.commit()
    return sent

_started = False
def start_scheduler(session_factory):
    global _started
    if _started or os.getenv("DISABLE_SCHEDULER"):
        return
    _started = True
    def loop():
        while True:
            try:
                session = session_factory()
                try: run_once(session)
                finally: session.close()
            except Exception:
                pass
            time.sleep(60)
    threading.Thread(target=loop, daemon=True, name="reminder-scheduler").start()

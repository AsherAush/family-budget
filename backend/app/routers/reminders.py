"""Reminder settings + manual backup-to-email."""
import re
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from ..core.database import get_db
from ..core.security import current_user
from ..domain.models import User
from ..services.mailer import email_configured
from ..services.reminders import (FIELDS, get_or_create_settings,
                                  send_backup_email, settings_out)

router = APIRouter(tags=["reminders"])

class ReminderIn(BaseModel):
    daily_enabled: bool = False
    daily_time: str = "20:00"
    friday_enabled: bool = True
    friday_time: str = "10:00"
    budget_alert_enabled: bool = True
    recurring_alert_enabled: bool = True
    monthly_summary_enabled: bool = True
    income_alert_enabled: bool = False
    backup_enabled: bool = False
    backup_weekday: int = Field(default=4, ge=0, le=6)
    backup_time: str = "09:00"

def _valid_time(v):
    return bool(re.fullmatch(r"([01]\d|2[0-3]):[0-5]\d", v or ""))

@router.get("/reminders")
def get_reminders(user: User = Depends(current_user), session: Session = Depends(get_db)):
    return settings_out(get_or_create_settings(session, user.id))

@router.put("/reminders")
def put_reminders(body: ReminderIn, user: User = Depends(current_user),
                  session: Session = Depends(get_db)):
    for f in ("daily_time", "friday_time", "backup_time"):
        if not _valid_time(getattr(body, f)):
            raise HTTPException(422, "שעה לא תקינה")
    row = get_or_create_settings(session, user.id)
    for f in FIELDS:
        value = getattr(body, f)
        setattr(row, f, int(value) if isinstance(value, bool) else value)
    session.commit(); session.refresh(row)
    return settings_out(row)

@router.post("/backup/email")
def backup_to_email(user: User = Depends(current_user), session: Session = Depends(get_db)):
    if not email_configured():
        raise HTTPException(503, "שליחת מייל עדיין לא הוגדרה בשרת")
    try:
        ok = send_backup_email(session, user, user.data_owner_id)
    except Exception:
        ok = False
    if not ok:
        raise HTTPException(502, "שליחת הגיבוי נכשלה")
    return {"ok": True, "email": user.email}

# --- Custom reminders: user-created, plain text or month data ---

from datetime import date as _date
from typing import Optional
from ..domain.models import CustomReminder

KINDS = ("plain", "month_current", "month_previous")
SCHEDULES = ("weekly", "monthly", "once")

class CustomReminderIn(BaseModel):
    text: str = Field(default="", max_length=500)
    kind: str = "plain"
    schedule: str = "weekly"
    weekday: Optional[int] = Field(default=None, ge=0, le=6)
    day_of_month: Optional[int] = Field(default=None, ge=1, le=31)
    once_date: Optional[_date] = None
    time: str = "09:00"
    enabled: bool = True

def _custom_out(r):
    return {"id": r.id, "text": r.text, "kind": r.kind,
            "schedule": r.schedule, "weekday": r.weekday,
            "day_of_month": r.day_of_month,
            "once_date": r.once_date.isoformat() if r.once_date else None,
            "time": r.time, "enabled": bool(r.enabled)}

def _validate_custom(body, check_past=True):
    if body.kind not in KINDS or body.schedule not in SCHEDULES:
        raise HTTPException(422, "סוג תזכורת לא תקין")
    if not _valid_time(body.time):
        raise HTTPException(422, "שעה לא תקינה")
    if body.kind == "plain" and not body.text.strip():
        raise HTTPException(422, "צריך לכתוב מה התזכורת")
    if body.schedule == "weekly" and body.weekday is None:
        raise HTTPException(422, "צריך לבחור יום בשבוע")
    if body.schedule == "monthly" and body.day_of_month is None:
        raise HTTPException(422, "צריך לבחור יום בחודש")
    if body.schedule == "once":
        if body.once_date is None:
            raise HTTPException(422, "צריך לבחור תאריך")
        if check_past and body.once_date < _date.today():
            raise HTTPException(422, "התאריך כבר עבר")

def _apply_custom(row, body):
    row.text = body.text.strip(); row.kind = body.kind
    row.schedule = body.schedule; row.time = body.time
    row.enabled = int(body.enabled)
    row.weekday = body.weekday if body.schedule == "weekly" else None
    row.day_of_month = body.day_of_month if body.schedule == "monthly" else None
    row.once_date = body.once_date if body.schedule == "once" else None

def _own_custom(session, user, reminder_id):
    row = (session.query(CustomReminder)
           .filter_by(id=reminder_id, user_id=user.id).first())
    if not row:
        raise HTTPException(404, "התזכורת לא נמצאה")
    return row

@router.get("/reminders/custom")
def list_custom(user: User = Depends(current_user), session: Session = Depends(get_db)):
    rows = (session.query(CustomReminder).filter_by(user_id=user.id)
            .order_by(CustomReminder.id).all())
    return [_custom_out(r) for r in rows]

@router.post("/reminders/custom", status_code=201)
def create_custom(body: CustomReminderIn, user: User = Depends(current_user),
                  session: Session = Depends(get_db)):
    _validate_custom(body)
    row = CustomReminder(user_id=user.id)
    _apply_custom(row, body)
    session.add(row); session.commit(); session.refresh(row)
    return _custom_out(row)

@router.put("/reminders/custom/{reminder_id}")
def update_custom(reminder_id: int, body: CustomReminderIn,
                  user: User = Depends(current_user),
                  session: Session = Depends(get_db)):
    _validate_custom(body, check_past=False)
    row = _own_custom(session, user, reminder_id)
    _apply_custom(row, body)
    session.commit(); session.refresh(row)
    return _custom_out(row)

@router.delete("/reminders/custom/{reminder_id}")
def delete_custom(reminder_id: int, user: User = Depends(current_user),
                  session: Session = Depends(get_db)):
    session.delete(_own_custom(session, user, reminder_id))
    session.commit()
    return {"ok": True}

"""Reminder settings + manual backup-to-email."""
import re
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from ..core.database import get_db
from ..core.security import current_user
from ..domain.models import User
from ..services.mailer import smtp_configured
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
    if not smtp_configured():
        raise HTTPException(503, "שליחת מייל עדיין לא הוגדרה בשרת (SMTP)")
    try:
        ok = send_backup_email(session, user, user.data_owner_id)
    except Exception:
        ok = False
    if not ok:
        raise HTTPException(502, "שליחת הגיבוי נכשלה")
    return {"ok": True, "email": user.email}

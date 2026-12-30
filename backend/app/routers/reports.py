"""On-demand month report to email."""
import re
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from ..core.database import get_db
from ..core.security import current_user
from ..domain.models import User
from ..services.mailer import email_configured
from ..services.month_email import send_month_email

router = APIRouter(tags=["reports"])


class MonthEmailIn(BaseModel):
    month: str  # YYYY-MM


@router.post("/reports/month/email")
def month_to_email(body: MonthEmailIn, user: User = Depends(current_user),
                   session: Session = Depends(get_db)):
    if not re.fullmatch(r"(20\d\d|2100)-(0[1-9]|1[0-2])", body.month or ""):
        raise HTTPException(422, "חודש לא תקין")
    if not email_configured():
        raise HTTPException(503, "שליחת מייל עדיין לא הוגדרה בשרת")
    try:
        ok = send_month_email(session, user, user.data_owner_id, body.month)
    except Exception:
        ok = False
    if not ok:
        raise HTTPException(502, "שליחת נתוני החודש נכשלה")
    return {"ok": True, "email": user.email, "month": body.month}

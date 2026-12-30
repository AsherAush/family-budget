"""Registration approval: only approved users may use the system.

New accounts (email or Google) are created ``pending`` and get no
token until the admin approves them in Settings. The admin is the
account whose email matches the ``ADMIN_EMAIL`` environment variable
(case-insensitive); the admin is always treated as approved. If no
admin is configured and the system has no users yet, the very first
account is approved so a fresh install is never locked out — every
later registration still waits for approval, so ADMIN_EMAIL must be
set for anyone to approve them.
"""
import os

from fastapi import HTTPException
from sqlalchemy.orm import Session

from ..core.config import settings
from ..domain.models import User
from ..repositories.repositories import UserRepository

PENDING_MESSAGE = ("תודה שנרשמת! הפרטים התקבלו בהצלחה. "
                   "החשבון ממתין לאישור מנהל המערכת, "
                   "ואחרי האישור תקבל עדכון במייל ותוכל להיכנס "
                   "עם אותו אימייל וסיסמה.")
BLOCKED_MESSAGE = "החשבון הזה חסום. פנה למנהל המערכת."


def admin_email() -> str:
    """ADMIN_EMAIL from the environment (empty = not configured).

    Read at call time so the value Render injects is always current
    and tests can toggle it with monkeypatch.setenv.
    """
    if "ADMIN_EMAIL" in os.environ:
        return os.environ["ADMIN_EMAIL"].strip().lower()
    return settings.admin_email


def is_admin(user: User) -> bool:
    admin = admin_email()
    return bool(admin) and (user.email or "").strip().lower() == admin


def initial_status(session: Session, email: str) -> str:
    """Status for a brand-new account with this (normalized) email."""
    admin = admin_email()
    if admin and email == admin:
        return "approved"
    if UserRepository(session).count() == 0:
        return "approved"  # first-ever account: never lock out a fresh install
    return "pending"


def ensure_approved(session: Session, user: User) -> None:
    """Raise 403 (Hebrew) unless the user may use the system.

    The admin account is auto-approved: if it was created pending
    (e.g. before ADMIN_EMAIL was set) it is flipped to approved here.
    """
    if is_admin(user):
        if user.status != "approved":
            user.status = "approved"
            session.commit()
        return
    if user.status == "pending":
        raise HTTPException(403, PENDING_MESSAGE)
    if user.status == "blocked":
        raise HTTPException(403, BLOCKED_MESSAGE)

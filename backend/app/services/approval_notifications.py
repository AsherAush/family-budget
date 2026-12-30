"""Email notifications around registration approval (via Resend).

1. A new pending account emails ADMIN_EMAIL so the admin knows to
   approve/reject in Settings (the in-app banner covers the case
   where email is not configured).
2. After the admin approves / rejects / blocks / unblocks, that user
   gets an email with the outcome and a login link.

Note: without a verified domain Resend only delivers to the Resend
account owner's own email, so the admin alert (to ADMIN_EMAIL, the
owner) works today, while decision emails to other users need a
verified domain + RESEND_FROM. Sending is best-effort: a mail
failure never blocks registration or an admin action.
"""
import logging
import os

from .approval import admin_email
from .mailer import send_email

logger = logging.getLogger(__name__)


def _base_url() -> str:
    return (os.getenv("APP_BASE_URL") or "").strip().rstrip("/")


def _settings_link() -> str:
    base = _base_url()
    return f"{base}/#settings" if base else "הגדרות ← משתמשים ממתינים לאישור"


def _login_link() -> str:
    return _base_url() or "אתר התקציב שלנו"


def notify_admin_new_pending(user) -> bool:
    """Email the admin that a new account waits for approval."""
    admin = admin_email()
    if not admin or (user.email or "").strip().lower() == admin:
        return False
    name = f" ({user.name})" if getattr(user, "name", None) else ""
    try:
        return send_email(
            admin,
            "משתמש חדש ממתין לאישור — התקציב שלנו",
            "שלום,\n\n"
            f"משתמש חדש נרשם למערכת וממתין לאישורך:\n{user.email}{name}\n\n"
            "לאישור או דחייה היכנס לכאן:\n"
            f"{_settings_link()}\n\n"
            "התקציב שלנו",
        )
    except Exception:  # never block registration on mail
        logger.exception("admin pending-approval email failed")
        return False


_DECISIONS = {
    "approved": (
        "החשבון שלך אושר — התקציב שלנו",
        "שלום{name},\n\n"
        "בשורות טובות: החשבון שלך אושר על ידי מנהל המערכת.\n"
        "אפשר להיכנס עכשיו עם אותו אימייל וסיסמה (או עם Google):\n"
        "{link}\n\n"
        "ברוכים הבאים!\nהתקציב שלנו",
    ),
    "rejected": (
        "עדכון לגבי החשבון שלך — התקציב שלנו",
        "שלום{name},\n\n"
        "תודה שנרשמת. לצערנו החשבון לא אושר בשלב זה, "
        "ולא ניתן להיכנס למערכת.\n"
        "אם מדובר בטעות, פנה למנהל המערכת.\n\n"
        "התקציב שלנו",
    ),
    "blocked": (
        "החשבון שלך נחסם — התקציב שלנו",
        "שלום{name},\n\n"
        "החשבון שלך במערכת נחסם על ידי מנהל המערכת, "
        "ולא ניתן להיכנס כרגע.\n"
        "לפרטים פנה למנהל המערכת.\n\n"
        "התקציב שלנו",
    ),
    "unblocked": (
        "החשבון שלך שוחרר — התקציב שלנו",
        "שלום{name},\n\n"
        "החסימה על החשבון שלך הוסרה, ואפשר להיכנס שוב:\n"
        "{link}\n\n"
        "התקציב שלנו",
    ),
}


def notify_user_decision(email, name, decision) -> bool:
    """Email a user the admin's decision (approved/rejected/blocked/unblocked)."""
    if decision not in _DECISIONS or not email:
        return False
    subject, template = _DECISIONS[decision]
    body = template.format(
        name=f" {name}" if name else "", link=_login_link())
    try:
        return send_email(email, subject, body)
    except Exception:  # never block the admin action on mail
        logger.exception("user decision email failed")
        return False

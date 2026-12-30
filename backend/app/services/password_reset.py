"""Password reset tokens + optional email delivery (via services.mailer)."""
import hashlib, os, secrets
from datetime import datetime, timedelta

from .mailer import email_configured, send_email

def make_token():
    token = secrets.token_urlsafe(32)
    return token, hashlib.sha256(token.encode()).hexdigest(), datetime.utcnow() + timedelta(hours=1)

def token_matches(token, stored_hash, expires_at):
    if not stored_hash or not expires_at or expires_at < datetime.utcnow():
        return False
    return secrets.compare_digest(hashlib.sha256(token.encode()).hexdigest(), stored_hash)

def send_reset_email(to_email, token):
    """Send via Resend if configured in env; returns True if sent."""
    if not email_configured():
        return False
    base = (os.getenv("APP_BASE_URL") or "http://localhost:5173").strip().rstrip("/")
    return send_email(
        to_email,
        "איפוס סיסמה - תקציב משפחתי",
        f"לאיפוס הסיסמה לחץ על הקישור (תקף לשעה):\n{base}/?reset_token={token}\n",
    )

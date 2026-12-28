"""Password reset tokens + optional SMTP delivery."""
import hashlib, os, secrets, smtplib
from datetime import datetime, timedelta
from email.message import EmailMessage

def make_token():
    token = secrets.token_urlsafe(32)
    return token, hashlib.sha256(token.encode()).hexdigest(), datetime.utcnow() + timedelta(hours=1)

def token_matches(token, stored_hash, expires_at):
    if not stored_hash or not expires_at or expires_at < datetime.utcnow():
        return False
    return secrets.compare_digest(hashlib.sha256(token.encode()).hexdigest(), stored_hash)

def send_reset_email(to_email, token):
    """Send via SMTP if configured in env; returns True if sent."""
    host = os.getenv("SMTP_HOST")
    if not host:
        return False
    base = os.getenv("APP_BASE_URL", "http://localhost:5173")
    msg = EmailMessage()
    msg["Subject"] = "איפוס סיסמה - תקציב משפחתי"
    msg["From"] = os.getenv("SMTP_FROM", os.getenv("SMTP_USER", "no-reply@localhost"))
    msg["To"] = to_email
    msg.set_content(f"לאיפוס הסיסמה לחץ על הקישור (תקף לשעה):\n{base}/?reset_token={token}\n")
    port = int(os.getenv("SMTP_PORT", "587"))
    with smtplib.SMTP(host, port, timeout=15) as smtp:
        smtp.starttls()
        if os.getenv("SMTP_USER"):
            smtp.login(os.getenv("SMTP_USER"), os.getenv("SMTP_PASSWORD", ""))
        smtp.send_message(msg)
    return True

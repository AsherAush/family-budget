"""SMTP delivery, env-configured, graceful no-op when unconfigured."""
import logging
import os
import re
import smtplib
import ssl
from email.message import EmailMessage

logger = logging.getLogger(__name__)


def _env(name):
    """Env value trimmed of surrounding whitespace/quotes (copy-paste safe)."""
    value = (os.getenv(name) or "").strip()
    if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
        value = value[1:-1].strip()
    return value


def _smtp_password():
    # Gmail shows app passwords grouped with spaces ("xxxx xxxx xxxx xxxx");
    # the real password has no spaces, and login fails if they are kept.
    return re.sub(r"\s+", "", _env("SMTP_PASSWORD"))


def smtp_configured():
    return bool(_env("SMTP_HOST"))


def send_email(to_email, subject, body, attachment=None):
    """attachment: (filename, bytes, subtype) optional. Returns True if sent."""
    host = _env("SMTP_HOST")
    if not host or not to_email:
        return False
    user = _env("SMTP_USER")
    msg = EmailMessage()
    msg["Subject"] = subject
    # Gmail rejects/rewrites a From that is not the authenticated account,
    # so fall back to SMTP_USER when SMTP_FROM is unset.
    msg["From"] = _env("SMTP_FROM") or user or "no-reply@localhost"
    msg["To"] = to_email.strip()
    msg.set_content(body)
    if attachment:
        filename, data, subtype = attachment
        msg.add_attachment(data, maintype="application", subtype=subtype, filename=filename)
    try:
        port = int(_env("SMTP_PORT") or "587")
    except ValueError:
        logger.error("SMTP_PORT is not a number; email not sent")
        return False
    try:
        if port == 465:  # implicit TLS
            with smtplib.SMTP_SSL(host, port, timeout=20,
                                  context=ssl.create_default_context()) as smtp:
                if user:
                    smtp.login(user, _smtp_password())
                smtp.send_message(msg)
        else:
            with smtplib.SMTP(host, port, timeout=20) as smtp:
                if port != 25:
                    # 587 (Gmail) requires STARTTLS before login; never
                    # swallow a failure and try to log in in clear text.
                    smtp.starttls(context=ssl.create_default_context())
                if user:
                    smtp.login(user, _smtp_password())
                smtp.send_message(msg)
    except Exception as exc:  # log the reason, never the credentials
        logger.error("SMTP send failed (%s:%s): %s: %s",
                     host, port, type(exc).__name__, exc)
        return False
    return True

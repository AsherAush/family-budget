"""Email delivery, env-configured, graceful no-op when unconfigured.

Preferred: Brevo HTTPS API (BREVO_API_KEY) — works on hosts that block
outbound SMTP ports, e.g. Render's free tier ("Network is unreachable"
on smtp.gmail.com:587). Fallback: classic SMTP (SMTP_HOST) for local use.
"""
import base64
import logging
import os
import re
import smtplib
import ssl
from email.message import EmailMessage

import httpx

logger = logging.getLogger(__name__)

BREVO_API_URL = "https://api.brevo.com/v3/smtp/email"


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


def _sender_email():
    return _env("BREVO_SENDER_EMAIL") or _env("SMTP_FROM") or _env("SMTP_USER")


def brevo_configured():
    return bool(_env("BREVO_API_KEY") and _sender_email())


def smtp_configured():
    """True when any email route is configured (Brevo API or SMTP).

    Name kept for existing callers/frontend field; prefer email_configured().
    """
    return brevo_configured() or bool(_env("SMTP_HOST"))


def email_configured():
    return smtp_configured()


def send_email(to_email, subject, body, attachment=None):
    """attachment: (filename, bytes, subtype) optional. Returns True if sent."""
    if not to_email:
        return False
    if brevo_configured():
        return _send_brevo(to_email.strip(), subject, body, attachment)
    return _send_smtp(to_email.strip(), subject, body, attachment)


def _send_brevo(to_email, subject, body, attachment=None):
    payload = {
        "sender": {
            "email": _sender_email(),
            "name": _env("BREVO_SENDER_NAME") or "התקציב שלנו",
        },
        "to": [{"email": to_email}],
        "subject": subject,
        "textContent": body,
    }
    if attachment:
        filename, data, _subtype = attachment
        payload["attachment"] = [{
            "name": filename,
            "content": base64.b64encode(data).decode("ascii"),
        }]
    try:
        response = httpx.post(
            BREVO_API_URL,
            json=payload,
            headers={
                "api-key": _env("BREVO_API_KEY"),
                "Content-Type": "application/json",
                "Accept": "application/json",
            },
            timeout=20,
        )
    except Exception as exc:  # log the reason, never the api key
        logger.error("Brevo send failed: %s: %s", type(exc).__name__, exc)
        return False
    if response.status_code in (200, 201, 202):
        return True
    # Brevo error body has code/message (e.g. sender not verified); no secrets.
    logger.error("Brevo send failed: HTTP %s: %s",
                 response.status_code, response.text[:500])
    return False


def _send_smtp(to_email, subject, body, attachment=None):
    host = _env("SMTP_HOST")
    if not host:
        return False
    user = _env("SMTP_USER")
    msg = EmailMessage()
    msg["Subject"] = subject
    # Gmail rejects/rewrites a From that is not the authenticated account,
    # so fall back to SMTP_USER when SMTP_FROM is unset.
    msg["From"] = _env("SMTP_FROM") or user or "no-reply@localhost"
    msg["To"] = to_email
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

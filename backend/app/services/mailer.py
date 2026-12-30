"""Email delivery via the Resend HTTPS API, graceful no-op unconfigured.

Email goes over HTTPS, which works on Render free.
Without a verified domain Resend only delivers to the Resend account
owner's own email (sender onboarding@resend.dev); sending to anyone
else requires verifying a domain in Resend and setting RESEND_FROM.
"""
import base64
import logging
import os

import httpx

logger = logging.getLogger(__name__)

RESEND_API_URL = "https://api.resend.com/emails"
DEFAULT_FROM = "התקציב שלנו <onboarding@resend.dev>"


def _env(name):
    """Env value trimmed of surrounding whitespace/quotes (copy-paste safe)."""
    value = (os.getenv(name) or "").strip()
    if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
        value = value[1:-1].strip()
    return value


def email_configured():
    return bool(_env("RESEND_API_KEY"))


def send_email(to_email, subject, body, attachment=None):
    """attachment: (filename, bytes, subtype) optional. Returns True if sent."""
    if not to_email or not email_configured():
        return False
    payload = {
        "from": _env("RESEND_FROM") or DEFAULT_FROM,
        "to": [to_email.strip()],
        "subject": subject,
        "text": body,
    }
    if attachment:
        filename, data, _subtype = attachment
        payload["attachments"] = [{
            "filename": filename,
            "content": base64.b64encode(data).decode("ascii"),
        }]
    try:
        response = httpx.post(
            RESEND_API_URL,
            json=payload,
            headers={
                "Authorization": f"Bearer {_env('RESEND_API_KEY')}",
                "Content-Type": "application/json",
            },
            timeout=20,
        )
    except Exception as exc:  # log the reason, never the api key
        logger.error("Resend send failed: %s: %s", type(exc).__name__, exc)
        return False
    if response.status_code in (200, 201):
        return True
    # Resend error body has name/message (e.g. recipient not allowed
    # without a verified domain); it never contains the api key.
    logger.error("Resend send failed: HTTP %s: %s",
                 response.status_code, response.text[:500])
    return False

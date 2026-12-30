"""SMTP delivery, env-configured, graceful no-op when unconfigured."""
import os, smtplib
from email.message import EmailMessage

def smtp_configured():
    return bool(os.getenv("SMTP_HOST"))

def send_email(to_email, subject, body, attachment=None):
    """attachment: (filename, bytes, subtype) optional. Returns True if sent."""
    host = os.getenv("SMTP_HOST")
    if not host or not to_email:
        return False
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = os.getenv("SMTP_FROM", os.getenv("SMTP_USER", "no-reply@localhost"))
    msg["To"] = to_email
    msg.set_content(body)
    if attachment:
        filename, data, subtype = attachment
        msg.add_attachment(data, maintype="application", subtype=subtype, filename=filename)
    port = int(os.getenv("SMTP_PORT", "587"))
    with smtplib.SMTP(host, port, timeout=20) as smtp:
        if port != 25:
            try: smtp.starttls()
            except smtplib.SMTPException: pass
        if os.getenv("SMTP_USER"):
            smtp.login(os.getenv("SMTP_USER"), os.getenv("SMTP_PASSWORD", ""))
        smtp.send_message(msg)
    return True

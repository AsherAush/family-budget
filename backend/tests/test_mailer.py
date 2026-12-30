"""Mailer: Gmail app-password spaces, STARTTLS on 587, From fallback."""
import os, tempfile
os.environ.setdefault('DATABASE_URL', f"sqlite:///{tempfile.mktemp(suffix='.db')}")
os.environ['DISABLE_SCHEDULER'] = '1'

from app.services import mailer


class FakeSMTP:
    instances = []

    def __init__(self, host, port, timeout=None, context=None):
        self.host, self.port = host, port
        self.starttls_called = False
        self.login_args = None
        self.sent = None
        FakeSMTP.instances.append(self)

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        return False

    def starttls(self, context=None):
        self.starttls_called = True

    def login(self, user, password):
        self.login_args = (user, password)

    def send_message(self, msg):
        self.sent = msg


def _setup(monkeypatch, **env):
    FakeSMTP.instances = []
    for key in ("SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASSWORD", "SMTP_FROM"):
        monkeypatch.delenv(key, raising=False)
    for key, value in env.items():
        monkeypatch.setenv(key, value)
    monkeypatch.setattr(mailer.smtplib, "SMTP", FakeSMTP)
    monkeypatch.setattr(mailer.smtplib, "SMTP_SSL", FakeSMTP)


def test_app_password_spaces_stripped_and_starttls(monkeypatch):
    _setup(monkeypatch, SMTP_HOST="smtp.gmail.com", SMTP_PORT="587",
           SMTP_USER=" user@example.com ",
           SMTP_PASSWORD="abcd efgh ijkl mnop")
    assert mailer.send_email("to@example.com", "hi", "body") is True
    smtp = FakeSMTP.instances[0]
    assert (smtp.host, smtp.port) == ("smtp.gmail.com", 587)
    assert smtp.starttls_called is True
    assert smtp.login_args == ("user@example.com", "abcdefghijklmnop")
    assert smtp.sent["From"] == "user@example.com"  # falls back to SMTP_USER
    assert smtp.sent["To"] == "to@example.com"


def test_unconfigured_is_noop(monkeypatch):
    _setup(monkeypatch)
    assert mailer.smtp_configured() is False
    assert mailer.send_email("to@example.com", "hi", "body") is False
    assert FakeSMTP.instances == []


def test_smtp_failure_returns_false_not_raise(monkeypatch):
    _setup(monkeypatch, SMTP_HOST="smtp.gmail.com", SMTP_PORT="587",
           SMTP_USER="user@example.com", SMTP_PASSWORD="x")

    class Boom(FakeSMTP):
        def login(self, user, password):
            raise mailer.smtplib.SMTPAuthenticationError(535, b"bad credentials")

    monkeypatch.setattr(mailer.smtplib, "SMTP", Boom)
    assert mailer.send_email("to@example.com", "hi", "body") is False

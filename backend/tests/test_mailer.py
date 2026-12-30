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
    for key in ("SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASSWORD", "SMTP_FROM", "BREVO_API_KEY", "BREVO_SENDER_EMAIL", "BREVO_SENDER_NAME"):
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


class FakeResponse:
    def __init__(self, status_code, text=""):
        self.status_code = status_code
        self.text = text


def _setup_brevo(monkeypatch, status=201):
    _setup(monkeypatch)
    for key in ("BREVO_API_KEY", "BREVO_SENDER_EMAIL", "BREVO_SENDER_NAME"):
        monkeypatch.delenv(key, raising=False)
    calls = []
    def fake_post(url, json=None, headers=None, timeout=None):
        calls.append((url, json, headers))
        return FakeResponse(status, '{"messageId":"x"}' if status < 300 else '{"code":"unauthorized"}')
    monkeypatch.setattr(mailer.httpx, "post", fake_post)
    return calls


def test_brevo_preferred_over_smtp_with_attachment(monkeypatch):
    calls = _setup_brevo(monkeypatch)
    monkeypatch.setenv("BREVO_API_KEY", " xkeysib-test ")
    monkeypatch.setenv("SMTP_FROM", "sender@example.com")
    monkeypatch.setenv("SMTP_HOST", "smtp.gmail.com")  # must NOT be used
    ok = mailer.send_email("to@example.com", "גיבוי", "body",
                           ("backup.json", b'{"a":1}', "json"))
    assert ok is True
    assert FakeSMTP.instances == []
    url, payload, headers = calls[0]
    assert url == "https://api.brevo.com/v3/smtp/email"
    assert headers["api-key"] == "xkeysib-test"
    assert payload["sender"]["email"] == "sender@example.com"
    assert payload["to"] == [{"email": "to@example.com"}]
    assert payload["textContent"] == "body"
    import base64
    assert base64.b64decode(payload["attachment"][0]["content"]) == b'{"a":1}'
    assert payload["attachment"][0]["name"] == "backup.json"
    assert mailer.email_configured() is True


def test_brevo_sender_email_overrides_and_failure_returns_false(monkeypatch):
    calls = _setup_brevo(monkeypatch, status=401)
    monkeypatch.setenv("BREVO_API_KEY", "xkeysib-test")
    monkeypatch.setenv("BREVO_SENDER_EMAIL", "verified@example.com")
    monkeypatch.setenv("SMTP_FROM", "other@example.com")
    assert mailer.send_email("to@example.com", "hi", "body") is False
    assert calls[0][1]["sender"]["email"] == "verified@example.com"
    assert "attachment" not in calls[0][1]


def test_brevo_key_without_sender_not_configured(monkeypatch):
    _setup_brevo(monkeypatch)
    monkeypatch.setenv("BREVO_API_KEY", "xkeysib-test")
    assert mailer.brevo_configured() is False
    assert mailer.email_configured() is False
    assert mailer.send_email("to@example.com", "hi", "body") is False

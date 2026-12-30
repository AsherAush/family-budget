"""Mailer: Resend HTTPS API only, default sender, attachments, failures."""
import base64, os, tempfile
os.environ.setdefault('DATABASE_URL', f"sqlite:///{tempfile.mktemp(suffix='.db')}")
os.environ['DISABLE_SCHEDULER'] = '1'

from app.services import mailer


class FakeResponse:
    def __init__(self, status_code, text=""):
        self.status_code = status_code
        self.text = text


def _setup(monkeypatch, status=200):
    for key in ("RESEND_API_KEY", "RESEND_FROM"):
        monkeypatch.delenv(key, raising=False)
    calls = []
    def fake_post(url, json=None, headers=None, timeout=None):
        calls.append((url, json, headers))
        return FakeResponse(status, '{"id":"x"}' if status < 300 else '{"message":"no"}')
    monkeypatch.setattr(mailer.httpx, "post", fake_post)
    return calls


def test_unconfigured_is_noop(monkeypatch):
    calls = _setup(monkeypatch)
    assert mailer.email_configured() is False
    assert mailer.send_email("to@example.com", "hi", "body") is False
    assert calls == []


def test_resend_default_sender_with_attachment(monkeypatch):
    calls = _setup(monkeypatch)
    monkeypatch.setenv("RESEND_API_KEY", " re_test ")
    ok = mailer.send_email("to@example.com", "גיבוי", "body",
                           ("backup.json", b'{"a":1}', "json"))
    assert ok is True
    assert mailer.email_configured() is True
    url, payload, headers = calls[0]
    assert url == "https://api.resend.com/emails"
    assert headers["Authorization"] == "Bearer re_test"
    assert payload["from"] == mailer.DEFAULT_FROM
    assert payload["to"] == ["to@example.com"]
    assert payload["text"] == "body"
    assert base64.b64decode(payload["attachments"][0]["content"]) == b'{"a":1}'
    assert payload["attachments"][0]["filename"] == "backup.json"


def test_resend_from_override_and_failure_returns_false(monkeypatch):
    calls = _setup(monkeypatch, status=403)
    monkeypatch.setenv("RESEND_API_KEY", "re_test")
    monkeypatch.setenv("RESEND_FROM", "התקציב שלנו <mail@example.com>")
    assert mailer.send_email("to@example.com", "hi", "body") is False
    assert calls[0][1]["from"] == "התקציב שלנו <mail@example.com>"
    assert "attachments" not in calls[0][1]


def test_resend_network_failure_returns_false(monkeypatch):
    _setup(monkeypatch)
    monkeypatch.setenv("RESEND_API_KEY", "re_test")
    def boom(*a, **k):
        raise RuntimeError("network down")
    monkeypatch.setattr(mailer.httpx, "post", boom)
    assert mailer.send_email("to@example.com", "hi", "body") is False

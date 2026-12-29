"""Shared fixtures: all tests share one client IP, so reset the auth
rate limiter between tests (register/login counts would 429 the suite).
"""
import pytest


@pytest.fixture(autouse=True)
def clear_auth_rate_limit():
    try:
        from app.main import app
    except Exception:
        yield
        return
    node = app.middleware_stack
    while node is not None:
        if hasattr(node, "hits"):
            node.hits.clear()
        node = getattr(node, "app", None)
    yield

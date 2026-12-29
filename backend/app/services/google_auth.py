"""Sign in with Google: verify a Google ID token server-side.

The browser gets an ID token (JWT) from Google Identity Services and
posts it to /auth/google. We never trust it as-is: Google's tokeninfo
endpoint validates the signature and expiry, and we additionally check
audience (must be our own client id), issuer, expiry and that the email
is verified. No client secret is needed for this flow, and httpx is
already a dependency, so no new package is required.
"""
import os
import time

import httpx

from ..core.config import settings

TOKENINFO_URL = "https://oauth2.googleapis.com/tokeninfo"
VALID_ISSUERS = {"accounts.google.com", "https://accounts.google.com"}


class GoogleAuthError(Exception):
    """Credential is invalid / not acceptable for login."""


def configured_client_id() -> str:
    """GOOGLE_CLIENT_ID from the environment (empty = feature off).

    Read at call time so the value Render injects is always current
    and tests can toggle it with monkeypatch.setenv.
    """
    if "GOOGLE_CLIENT_ID" in os.environ:
        return os.environ["GOOGLE_CLIENT_ID"].strip()
    return settings.google_client_id


def verify_google_credential(credential: str, client_id: str):
    """Return (verified normalized email, display name or None).

    The name comes from the verified token's name claim and is only
    used for display, never for identity decisions.
    """
    try:
        response = httpx.get(TOKENINFO_URL, params={"id_token": credential},
                             timeout=10)
    except httpx.HTTPError as exc:
        raise GoogleAuthError("unreachable") from exc
    if response.status_code != 200:
        raise GoogleAuthError("invalid token")
    claims = response.json()

    if claims.get("aud") != client_id:
        raise GoogleAuthError("wrong audience")
    if claims.get("iss") not in VALID_ISSUERS:
        raise GoogleAuthError("wrong issuer")
    try:
        if int(claims.get("exp", 0)) <= int(time.time()):
            raise GoogleAuthError("expired token")
    except (TypeError, ValueError) as exc:
        raise GoogleAuthError("bad expiry") from exc
    # tokeninfo returns email_verified as the string "true"/"false".
    if str(claims.get("email_verified")).lower() != "true":
        raise GoogleAuthError("email not verified")
    email = (claims.get("email") or "").strip().lower()
    if not email or "@" not in email:
        raise GoogleAuthError("no email")
    name = (claims.get("name") or claims.get("given_name") or "").strip()
    return email, (name[:120] or None)

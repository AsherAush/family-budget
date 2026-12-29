"""Password hashing, JWT issuing, current-user dependency."""
import re
from datetime import datetime, timedelta
import bcrypt
from fastapi import Depends, HTTPException, Request
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session
from .config import settings
from .database import get_db
from ..domain.models import User

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def verify_password(password: str, password_hash: str) -> bool:
    return bcrypt.checkpw(password.encode(), password_hash.encode())

def make_token(user_id: int) -> str:
    exp = datetime.utcnow() + timedelta(days=settings.jwt_expire_days)
    return jwt.encode({"sub": str(user_id), "exp": exp}, settings.jwt_secret, algorithm="HS256")

def current_user(request: Request, token: str = Depends(oauth2_scheme), session: Session = Depends(get_db)) -> User:
    try:
        user_id = int(jwt.decode(token, settings.jwt_secret, algorithms=["HS256"])["sub"])
    except (JWTError, KeyError, ValueError):
        raise HTTPException(401, "Invalid token")
    user = session.get(User, user_id)
    if not user:
        raise HTTPException(401, "User not found")
    # Pending/blocked accounts cannot use the API even with an old
    # token issued before they were blocked.
    from ..services.approval import ensure_approved
    ensure_approved(session, user)
    # Household sharing: the X-Household-Id header selects the active
    # workspace (validated against memberships, else 403); data
    # endpoints scope by user.data_owner_id (the active household's
    # owner), and a viewer in the active household cannot write data
    # there. Own-account and household actions stay allowed for
    # viewers. Recovery endpoints fall back to the default household
    # on a stale/invalid header instead of 403, so a client removed
    # from a household can still list its workspaces / accept invites.
    from ..services.household import VIEWER_MESSAGE, attach_context
    path = request.url.path
    if path.startswith("/api/"):
        path = path[4:]
    fallback = (
        (request.method == "GET" and path in ("/households", "/auth/me"))
        or re.fullmatch(r"/household/invites/\d+/(accept|decline)", path)
        is not None)
    attach_context(session, user,
                   request.headers.get("x-household-id"),
                   fallback=fallback)
    if (user.household_role == "viewer"
            and request.method in ("POST", "PUT", "PATCH", "DELETE")
            and not path.startswith(("/auth/", "/household"))):
        raise HTTPException(403, VIEWER_MESSAGE)
    return user

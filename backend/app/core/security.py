"""Password hashing, JWT issuing, current-user dependency."""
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
    # Household sharing: data endpoints scope by user.data_owner_id
    # (the household owner), and a viewer member cannot write data.
    # Own-account and household actions stay allowed for viewers.
    from ..services.household import VIEWER_MESSAGE, attach_context
    attach_context(session, user)
    path = request.url.path
    if path.startswith("/api/"):
        path = path[4:]
    if (user.household_role == "viewer"
            and request.method in ("POST", "PUT", "PATCH", "DELETE")
            and not path.startswith(("/auth/", "/household"))):
        raise HTTPException(403, VIEWER_MESSAGE)
    return user

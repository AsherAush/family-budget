"""Auth endpoints: thin HTTP layer over repositories + security."""
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from ..core.database import get_db
from ..core.security import current_user, hash_password, make_token, verify_password
from ..domain.models import User
from ..domain.schemas import ChangePasswordIn, ForgotPasswordIn, RegisterIn, ResetPasswordIn
from ..repositories.repositories import UserRepository

router = APIRouter(tags=["auth"])

@router.post("/auth/register")
def register(body: RegisterIn, session: Session = Depends(get_db)):
    repo = UserRepository(session)
    if repo.by_email(body.email):
        raise HTTPException(400, "Email already registered")
    user = repo.add(User(email=body.email.strip().lower(), password_hash=hash_password(body.password)))
    return {"access_token": make_token(user.id), "token_type": "bearer"}

@router.post("/auth/login")
def login(form: OAuth2PasswordRequestForm = Depends(), session: Session = Depends(get_db)):
    user = UserRepository(session).by_email(form.username)
    if not user or not verify_password(form.password, user.password_hash):
        raise HTTPException(401, "Wrong email or password")
    return {"access_token": make_token(user.id), "token_type": "bearer"}

@router.post("/auth/change-password")
def change_password(body: ChangePasswordIn, user: User = Depends(current_user),
                    session: Session = Depends(get_db)):
    if not verify_password(body.current_password, user.password_hash):
        raise HTTPException(400, "Current password is wrong")
    user.password_hash = hash_password(body.new_password)
    session.commit()
    return {"ok": True}

@router.post("/auth/forgot-password")
def forgot_password(body: ForgotPasswordIn, session: Session = Depends(get_db)):
    """Always generic response. Emails reset link if SMTP configured."""
    from ..services.password_reset import make_token as make_reset, send_reset_email
    user = UserRepository(session).by_email(body.email)
    sent = False
    if user:
        token, token_hash, expires = make_reset()
        user.reset_token_hash, user.reset_expires_at = token_hash, expires
        session.commit()
        try:
            sent = send_reset_email(user.email, token)
        except Exception:
            sent = False
    return {"ok": True, "email_sent": sent,
            "message": "אם האימייל רשום, נשלח קישור לאיפוס סיסמה"}

@router.post("/auth/reset-password")
def reset_password(body: ResetPasswordIn, session: Session = Depends(get_db)):
    from ..services.password_reset import token_matches
    users = session.query(User).filter(User.reset_token_hash.isnot(None)).all()
    user = next((u for u in users
                 if token_matches(body.token, u.reset_token_hash, u.reset_expires_at)), None)
    if not user:
        raise HTTPException(400, "Reset link is invalid or expired")
    user.password_hash = hash_password(body.new_password)
    user.reset_token_hash = None
    user.reset_expires_at = None
    session.commit()
    return {"ok": True}

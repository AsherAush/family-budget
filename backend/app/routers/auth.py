"""Auth endpoints: thin HTTP layer over repositories + security."""
import secrets

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from ..core.database import get_db
from ..core.security import current_user, hash_password, make_token, verify_password
from ..domain.models import User
from ..domain.schemas import (ChangePasswordIn, DeleteAccountIn,
                              ForgotPasswordIn, GoogleLoginIn,
                              RegisterIn, ResetPasswordIn)
from ..services.account_deletion import AccountDeletionError, delete_account
from ..repositories.repositories import UserRepository
from ..services.approval import (PENDING_MESSAGE, ensure_approved,
                                 initial_status, is_admin)
from ..services.approval_notifications import notify_admin_new_pending
from ..services.household import households_payload, join_invited_household
from ..services.google_auth import (GoogleAuthError, configured_client_id,
                                    verify_google_credential)

router = APIRouter(tags=["auth"])

@router.post("/auth/register")
def register(body: RegisterIn, session: Session = Depends(get_db)):
    repo = UserRepository(session)
    if repo.by_email(body.email):
        raise HTTPException(400, "Email already registered")
    email = body.email.strip().lower()
    user = repo.add(User(email=email,
                         password_hash=hash_password(body.password),
                         status=initial_status(session, email)))
    join_invited_household(session, user)  # invite = join + approval
    if user.status == "pending":
        notify_admin_new_pending(user)
    if user.status != "approved":
        # No token until the admin approves (Settings -> user approval).
        return {"status": "pending", "message": PENDING_MESSAGE}
    return {"access_token": make_token(user.id), "token_type": "bearer",
            "status": "approved"}

@router.post("/auth/login")
def login(form: OAuth2PasswordRequestForm = Depends(), session: Session = Depends(get_db)):
    user = UserRepository(session).by_email(form.username)
    if not user or not verify_password(form.password, user.password_hash):
        raise HTTPException(401, "Wrong email or password")
    ensure_approved(session, user)  # 403 Hebrew while pending/blocked
    return {"access_token": make_token(user.id), "token_type": "bearer"}

@router.get("/auth/config")
def auth_config():
    """Public login options for the frontend (client id is not a secret)."""
    return {"google_client_id": configured_client_id() or None}

@router.get("/auth/me")
def me(user: User = Depends(current_user),
       session: Session = Depends(get_db)):
    """Who am I: email, approval status, admin flag, workspaces.

    Stale X-Household-Id falls back to the default household here
    (recovery), so the client can always re-sync its switcher.
    """
    admin = is_admin(user)
    pending_count = (session.query(User)
                     .filter(User.status == "pending").count()
                     if admin else 0)
    return {"id": user.id, "email": user.email, "name": user.name,
            "status": user.status or "approved",
            "is_admin": admin,
            "pending_count": pending_count,
            "household_role": user.household_role,
            **households_payload(session, user)}


@router.post("/auth/google")
def google_login(body: GoogleLoginIn, session: Session = Depends(get_db)):
    """Sign in with Google: verified ID token -> our JWT.

    Existing account with the same email (case-insensitive) is logged
    in as-is; a new email creates an account with a random, unusable
    password (Google remains its way in; reset-by-email can set one).
    """
    client_id = configured_client_id()
    if not client_id:
        raise HTTPException(503, "ההתחברות עם Google לא מוגדרת במערכת")
    try:
        email, name = verify_google_credential(body.credential, client_id)
        email = email.strip().lower()
    except GoogleAuthError:
        raise HTTPException(401, "ההתחברות עם Google נכשלה, נסה שוב")
    repo = UserRepository(session)
    user = repo.by_email(email)
    if not user:
        user = repo.add(User(
            email=email, name=name,
            password_hash=hash_password(secrets.token_urlsafe(32)),
            status=initial_status(session, email)))
        join_invited_household(session, user)
        if user.status == "pending":
            notify_admin_new_pending(user)
    elif name and user.name != name:
        # Keep the display name fresh from Google on every sign-in,
        # even while pending, so it is ready once approved.
        user.name = name
        session.commit()
    ensure_approved(session, user)  # new Google accounts wait for approval
    return {"access_token": make_token(user.id), "token_type": "bearer",
            "email": user.email, "name": user.name}

@router.post("/auth/change-password")
def change_password(body: ChangePasswordIn, user: User = Depends(current_user),
                    session: Session = Depends(get_db)):
    if not verify_password(body.current_password, user.password_hash):
        raise HTTPException(400, "Current password is wrong")
    user.password_hash = hash_password(body.new_password)
    session.commit()
    return {"ok": True}

@router.post("/auth/delete-account")
def delete_own_account(body: DeleteAccountIn,
                       user: User = Depends(current_user),
                       session: Session = Depends(get_db)):
    """Permanently delete own account and everything it owns.

    Strong confirmation: own email + the word מחק. Works for Google
    accounts too (no usable password to check).
    """
    if body.confirmation.strip() != "מחק" or \
            body.email.strip().lower() != user.email.lower():
        raise HTTPException(400, "האישור לא תואם. כתוב את האימייל שלך ואת המילה מחק.")
    try:
        delete_account(session, user)
    except AccountDeletionError as exc:
        raise HTTPException(400, str(exc))
    return {"ok": True, "deleted": True}

@router.post("/auth/forgot-password")
def forgot_password(body: ForgotPasswordIn, session: Session = Depends(get_db)):
    """Always generic response. Emails reset link if email is configured."""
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

"""Admin endpoints: approve / reject / block user accounts.

Only the ADMIN_EMAIL account may use these. Reject deletes a pending
account outright; block/unblock toggles an approved account's access
without deleting its data. The admin can never block or reject
themselves.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..core.database import get_db
from ..core.security import current_user
from ..domain.models import User
from ..repositories.repositories import UserRepository
from ..services.approval import is_admin
from ..services.approval_notifications import notify_user_decision
from ..services.household import delete_user_household_rows

router = APIRouter(tags=["admin"])


def require_admin(user: User = Depends(current_user)) -> User:
    if not is_admin(user):
        raise HTTPException(403, "רק מנהל המערכת יכול לאשר משתמשים")
    return user


def _serialize(user: User) -> dict:
    return {
        "id": user.id,
        "email": user.email, "name": user.name,
        "status": user.status or "approved",
        "is_admin": is_admin(user),
        "created_at": user.created_at.isoformat() if user.created_at else None,
    }


def _target(session: Session, user_id: int, admin: User) -> User:
    target = UserRepository(session).get(user_id)
    if not target:
        raise HTTPException(404, "המשתמש לא נמצא")
    if target.id == admin.id:
        raise HTTPException(400, "אי אפשר לחסום או לדחות את חשבון המנהל עצמו")
    return target


@router.get("/admin/users")
def list_users(admin: User = Depends(require_admin),
               session: Session = Depends(get_db)):
    """All accounts, pending first so approvals are impossible to miss."""
    users = UserRepository(session).list_all()
    users.sort(key=lambda u: (u.status != "pending", u.id))
    return [_serialize(u) for u in users]


@router.post("/admin/users/{user_id}/approve")
def approve_user(user_id: int, admin: User = Depends(require_admin),
                 session: Session = Depends(get_db)):
    target = _target(session, user_id, admin)
    changed = target.status != "approved"
    target.status = "approved"
    session.commit()
    if changed:
        notify_user_decision(target.email, target.name, "approved")
    return _serialize(target)


@router.post("/admin/users/{user_id}/reject")
def reject_user(user_id: int, admin: User = Depends(require_admin),
                session: Session = Depends(get_db)):
    """Delete a pending account (approved accounts: block instead)."""
    target = _target(session, user_id, admin)
    if target.status != "pending":
        raise HTTPException(400, "אפשר לדחות רק חשבון שממתין לאישור; "
                                 "חשבון פעיל אפשר לחסום")
    email, name = target.email, target.name
    delete_user_household_rows(session, target)
    UserRepository(session).delete(target)
    notify_user_decision(email, name, "rejected")
    return {"ok": True}


@router.post("/admin/users/{user_id}/block")
def block_user(user_id: int, admin: User = Depends(require_admin),
               session: Session = Depends(get_db)):
    target = _target(session, user_id, admin)
    changed = target.status != "blocked"
    target.status = "blocked"
    session.commit()
    if changed:
        notify_user_decision(target.email, target.name, "blocked")
    return _serialize(target)


@router.post("/admin/users/{user_id}/unblock")
def unblock_user(user_id: int, admin: User = Depends(require_admin),
                 session: Session = Depends(get_db)):
    target = _target(session, user_id, admin)
    changed = target.status != "approved"
    target.status = "approved"
    session.commit()
    if changed:
        notify_user_decision(target.email, target.name, "unblocked")
    return _serialize(target)

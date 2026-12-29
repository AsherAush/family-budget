"""Household sharing endpoints: invite, accept, roles, leave.

Only the household owner invites, changes roles, and removes
members. An invited existing account accepts/declines here; a
brand-new account with an invited email joins automatically at
signup (see services.household.join_invited_household).
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..core.database import get_db
from ..core.security import current_user
from ..domain.models import User
from ..domain.schemas import (HouseholdInviteIn, HouseholdNameIn,
                              HouseholdRoleIn)
from ..services import household as svc

router = APIRouter(tags=["household"])


def _owner(user: User) -> User:
    if user.household_role != "owner":
        raise HTTPException(403, "רק בעל משק הבית יכול לנהל חברים")
    return user


@router.get("/households")
def list_households(user: User = Depends(current_user),
                    session: Session = Depends(get_db)):
    """Workspaces for the switcher; stale header falls back (recovery)."""
    return svc.households_payload(session, user)


@router.get("/household")
def get_household(user: User = Depends(current_user),
                  session: Session = Depends(get_db)):
    return svc.household_state(session, user)


@router.patch("/household/name")
def rename_household(body: HouseholdNameIn,
                     user: User = Depends(current_user),
                     session: Session = Depends(get_db)):
    svc.rename_household(session, _owner(user), body.name)
    return svc.household_state(session, user)


@router.post("/household/invites")
def create_invite(body: HouseholdInviteIn,
                  user: User = Depends(current_user),
                  session: Session = Depends(get_db)):
    invite = svc.invite_member(session, _owner(user), body.email, body.role)
    return {"id": invite.id, "email": invite.email, "role": invite.role}


@router.delete("/household/invites/{invite_id}")
def revoke_invite(invite_id: int, user: User = Depends(current_user),
                  session: Session = Depends(get_db)):
    svc.revoke_invite(session, _owner(user), invite_id)
    return {"ok": True}


@router.post("/household/invites/{invite_id}/accept")
def accept_invite(invite_id: int, user: User = Depends(current_user),
                  session: Session = Depends(get_db)):
    svc.accept_invite(session, user, invite_id)
    return svc.household_state(session, user)


@router.post("/household/invites/{invite_id}/decline")
def decline_invite(invite_id: int, user: User = Depends(current_user),
                   session: Session = Depends(get_db)):
    svc.decline_invite(session, user, invite_id)
    return {"ok": True}


@router.patch("/household/members/{user_id}")
def set_role(user_id: int, body: HouseholdRoleIn,
             user: User = Depends(current_user),
             session: Session = Depends(get_db)):
    svc.set_member_role(session, _owner(user), user_id, body.role)
    return svc.household_state(session, user)


@router.delete("/household/members/{user_id}")
def remove_member(user_id: int, user: User = Depends(current_user),
                  session: Session = Depends(get_db)):
    svc.remove_member(session, _owner(user), user_id)
    return svc.household_state(session, user)


@router.post("/household/leave")
def leave(user: User = Depends(current_user),
          session: Session = Depends(get_db)):
    svc.leave_household(session, user)
    return svc.household_state(session, user)

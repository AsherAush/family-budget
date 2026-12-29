"""Household sharing: one owner's data, shared with family members.

Data rows stay scoped by the household owner's user_id. Every data
endpoint resolves the caller to ``data_owner_id`` (attached to the
user object by the current_user dependency), so an editor member
reads and writes the owner's rows exactly as the owner does, and a
viewer is blocked from writes centrally in the same dependency.

Each user also keeps a personal household they own. Joining someone
else's household only moves the membership row; leaving or being
removed moves it back, and any personal data is untouched.
"""
from fastapi import HTTPException
from sqlalchemy.orm import Session

from ..domain.models import (Household, HouseholdInvite, HouseholdMember,
                             User)

ROLES = ("editor", "viewer")
VIEWER_MESSAGE = "יש לך הרשאת צפייה בלבד במשק הבית הזה, אי אפשר לשנות נתונים."


def _member(session: Session, user_id: int):
    return (session.query(HouseholdMember)
            .filter_by(user_id=user_id).first())


def _personal_household(session: Session, user: User) -> Household:
    house = (session.query(Household)
             .filter_by(owner_id=user.id).order_by(Household.id).first())
    if house is None:
        house = Household(owner_id=user.id)
        session.add(house)
        session.flush()
    return house


def ensure_membership(session: Session, user: User) -> HouseholdMember:
    """Return the user's membership, creating a personal household
    (owner role) for users who have none yet. Idempotent."""
    member = _member(session, user.id)
    if member is not None:
        return member
    house = _personal_household(session, user)
    member = HouseholdMember(household_id=house.id, user_id=user.id,
                             role="owner")
    session.add(member)
    session.commit()
    session.refresh(member)
    return member


def attach_context(session: Session, user: User) -> User:
    """Attach household role + data owner id for this request."""
    member = ensure_membership(session, user)
    house = session.get(Household, member.household_id)
    user.household_id = house.id
    user.household_role = member.role
    user.data_owner_id = house.owner_id
    return user


def _join(session: Session, user: User, invite: HouseholdInvite) -> None:
    member = ensure_membership(session, user)
    member.household_id = invite.household_id
    member.role = invite.role
    invite.status = "accepted"
    if user.status == "pending":
        user.status = "approved"  # the invite is the approval
    session.commit()


def join_invited_household(session: Session, user: User) -> bool:
    """Auto-join on signup: a pending invite for this email joins the
    new account to that household and approves it. Returns joined."""
    invite = (session.query(HouseholdInvite)
              .filter_by(email=user.email, status="pending")
              .order_by(HouseholdInvite.id).first())
    if invite is None:
        ensure_membership(session, user)
        return False
    _join(session, user, invite)
    return True


def invite_member(session: Session, owner: User, email: str,
                  role: str) -> HouseholdInvite:
    """Owner invites an email. Existing pending accounts are approved
    by the invite; they still accept explicitly in Settings."""
    if role not in ROLES:
        raise HTTPException(400, "הרשאה לא תקינה")
    email = email.strip().lower()
    if email == owner.email:
        raise HTTPException(400, "אי אפשר להזמין את עצמך")
    house_id = owner.household_id
    existing_user = session.query(User).filter_by(email=email).first()
    if existing_user is not None:
        member = _member(session, existing_user.id)
        if member is not None and member.household_id == house_id:
            raise HTTPException(400, "המשתמש הזה כבר חבר במשק הבית")
        if existing_user.status == "pending":
            existing_user.status = "approved"
    invite = (session.query(HouseholdInvite)
              .filter_by(household_id=house_id, email=email).first())
    if invite is None:
        invite = HouseholdInvite(household_id=house_id, email=email,
                                 role=role, invited_by=owner.id)
        session.add(invite)
    else:
        invite.role = role
        invite.status = "pending"
        invite.invited_by = owner.id
    session.commit()
    session.refresh(invite)
    return invite


def accept_invite(session: Session, user: User, invite_id: int) -> None:
    invite = session.get(HouseholdInvite, invite_id)
    if (invite is None or invite.status != "pending"
            or invite.email != user.email):
        raise HTTPException(404, "ההזמנה לא נמצאה")
    _join(session, user, invite)
    attach_context(session, user)


def decline_invite(session: Session, user: User, invite_id: int) -> None:
    invite = session.get(HouseholdInvite, invite_id)
    if (invite is None or invite.status != "pending"
            or invite.email != user.email):
        raise HTTPException(404, "ההזמנה לא נמצאה")
    invite.status = "declined"
    session.commit()


def _return_to_personal(session: Session, user: User) -> None:
    member = ensure_membership(session, user)
    house = _personal_household(session, user)
    member.household_id = house.id
    member.role = "owner"
    session.commit()


def leave_household(session: Session, user: User) -> None:
    if user.household_role == "owner":
        raise HTTPException(400, "בעל משק הבית לא יכול לעזוב אותו")
    _return_to_personal(session, user)
    attach_context(session, user)


def _member_target(session: Session, owner: User, user_id: int):
    if user_id == owner.id:
        raise HTTPException(400, "אי אפשר לשנות את בעל משק הבית")
    member = _member(session, user_id)
    if member is None or member.household_id != owner.household_id:
        raise HTTPException(404, "החבר לא נמצא במשק הבית")
    return member


def set_member_role(session: Session, owner: User, user_id: int,
                    role: str) -> None:
    if role not in ROLES:
        raise HTTPException(400, "הרשאה לא תקינה")
    _member_target(session, owner, user_id).role = role
    session.commit()


def remove_member(session: Session, owner: User, user_id: int) -> None:
    _member_target(session, owner, user_id)
    target = session.get(User, user_id)
    _return_to_personal(session, target)


def revoke_invite(session: Session, owner: User, invite_id: int) -> None:
    invite = session.get(HouseholdInvite, invite_id)
    if invite is None or invite.household_id != owner.household_id:
        raise HTTPException(404, "ההזמנה לא נמצאה")
    invite.status = "revoked"
    session.commit()


def household_state(session: Session, user: User) -> dict:
    """Members, invites (owner only), and invites waiting for me."""
    members = []
    rows = (session.query(HouseholdMember, User)
            .join(User, User.id == HouseholdMember.user_id)
            .filter(HouseholdMember.household_id == user.household_id)
            .order_by(HouseholdMember.id).all())
    for member, member_user in rows:
        members.append({
            "user_id": member_user.id, "name": member_user.name,
            "email": member_user.email, "role": member.role,
            "is_me": member_user.id == user.id,
        })
    invites = []
    if user.household_role == "owner":
        invites = [{
            "id": inv.id, "email": inv.email, "role": inv.role,
        } for inv in session.query(HouseholdInvite)
            .filter_by(household_id=user.household_id, status="pending")
            .order_by(HouseholdInvite.id).all()]
    waiting = []
    for inv in (session.query(HouseholdInvite)
                .filter_by(email=user.email, status="pending")
                .order_by(HouseholdInvite.id).all()):
        if inv.household_id == user.household_id:
            continue
        house = session.get(Household, inv.household_id)
        inviter = session.get(User, house.owner_id) if house else None
        waiting.append({
            "id": inv.id, "role": inv.role,
            "from_name": inviter.name if inviter else None,
            "from_email": inviter.email if inviter else None,
        })
    return {
        "role": user.household_role,
        "is_owner": user.household_role == "owner",
        "members": members, "invites": invites,
        "waiting_invites": waiting,
    }


def delete_user_household_rows(session: Session, user: User) -> None:
    """Cleanup before an account is deleted (admin reject): its
    membership, invites it sent, and households it owns (with their
    members returned to their personal households)."""
    for house in session.query(Household).filter_by(owner_id=user.id).all():
        for member in (session.query(HouseholdMember)
                       .filter_by(household_id=house.id).all()):
            if member.user_id != user.id:
                member_user = session.get(User, member.user_id)
                if member_user is not None:
                    _return_to_personal(session, member_user)
        session.query(HouseholdInvite).filter_by(
            household_id=house.id).delete()
        session.query(HouseholdMember).filter_by(
            household_id=house.id).delete()
        session.delete(house)
    session.query(HouseholdInvite).filter_by(invited_by=user.id).delete()
    session.query(HouseholdMember).filter_by(user_id=user.id).delete()
    session.commit()

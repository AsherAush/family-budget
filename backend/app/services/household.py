"""Household sharing: multiple workspaces per user, switched per request.

Data rows stay scoped by the active household owner's user_id. Every
data endpoint resolves the caller to ``data_owner_id`` (attached to
the user object by the current_user dependency), so an editor member
reads and writes the owner's rows exactly as the owner does, and a
viewer is blocked from writes centrally in the same dependency.

A user belongs to several households at once: always their own
personal household (owner role) plus any shared households they were
invited to. The client picks the active one with the X-Household-Id
header; without it the default is the earliest shared (non-own)
membership, else their own — so an invited wife lands on the shared
budget, and can switch to her personal one explicitly. Joining adds
a membership row and never touches the personal household; leaving
or being removed deletes only that membership row.
"""
from fastapi import HTTPException
from sqlalchemy.orm import Session

from ..domain.models import (Household, HouseholdInvite, HouseholdMember,
                             User)

ROLES = ("editor", "viewer")
VIEWER_MESSAGE = "יש לך הרשאת צפייה בלבד במשק הבית הזה, אי אפשר לשנות נתונים."
NO_ACCESS_MESSAGE = "אין לך גישה למשק הבית הזה"


def _memberships(session: Session, user_id: int):
    """(member, household) rows for a user, earliest membership first."""
    return (session.query(HouseholdMember, Household)
            .join(Household, Household.id == HouseholdMember.household_id)
            .filter(HouseholdMember.user_id == user_id)
            .order_by(HouseholdMember.id).all())


def _member_in(session: Session, household_id: int, user_id: int):
    return (session.query(HouseholdMember)
            .filter_by(household_id=household_id, user_id=user_id)
            .first())


def ensure_own_membership(session: Session, user: User) -> Household:
    """Guarantee the user's own household + owner membership.

    Creates the personal household for users who have none, and adds
    (or repairs to owner) the membership row for every household the
    user owns — e.g. a wife who joined a shared household under the
    old single-membership model still owns her personal household but
    has no membership row in it. Idempotent; returns the earliest
    owned household.
    """
    owned = (session.query(Household).filter_by(owner_id=user.id)
             .order_by(Household.id).all())
    changed = False
    if not owned:
        house = Household(owner_id=user.id)
        session.add(house)
        session.flush()
        owned = [house]
        changed = True
    for house in owned:
        member = _member_in(session, house.id, user.id)
        if member is None:
            session.add(HouseholdMember(household_id=house.id,
                                        user_id=user.id, role="owner"))
            changed = True
        elif member.role != "owner":
            member.role = "owner"
            changed = True
    if changed:
        session.commit()
    return owned[0]


def _default_membership(rows, user: User):
    """Earliest shared (non-own) membership, else the own one."""
    for member, house in rows:
        if house.owner_id != user.id:
            return member, house
    return rows[0]


def attach_context(session: Session, user: User, household_id=None,
                   fallback: bool = False) -> User:
    """Attach active household role + data owner id for this request.

    ``household_id`` is the raw X-Household-Id header (or an id from
    internal callers); membership is validated, else 403. With
    ``fallback`` an invalid/stale header resolves to the default
    household instead — used by recovery endpoints (GET /households,
    GET /auth/me, invite accept/decline) so a client holding a stale
    id after being removed can still recover. No header = default.
    """
    ensure_own_membership(session, user)
    rows = _memberships(session, user.id)
    selected = None
    if household_id is not None and str(household_id).strip() != "":
        try:
            wanted = int(str(household_id).strip())
        except ValueError:
            wanted = None
        selected = next(((m, h) for m, h in rows if h.id == wanted), None)
        if selected is None and not fallback:
            raise HTTPException(403, NO_ACCESS_MESSAGE)
    if selected is None:
        selected = _default_membership(rows, user)
    member, house = selected
    user.household_id = house.id
    user.active_household_id = house.id
    user.household_role = member.role
    user.household_is_own = house.owner_id == user.id
    user.data_owner_id = house.owner_id
    return user


def _display_name(house: Household, user: User) -> str:
    if house.name and house.name.strip():
        return house.name.strip()
    return "שלי" if house.owner_id == user.id else "התקציב שלנו"


def households_list(session: Session, user: User) -> list:
    """All the user's workspaces for the switcher UI."""
    rows = _memberships(session, user.id)
    owners = {u.id: u for u in session.query(User).filter(
        User.id.in_({house.owner_id for _, house in rows})).all()}
    result = []
    for member, house in rows:
        owner = owners.get(house.owner_id)
        owner_name = None
        if owner is not None:
            owner_name = ((owner.name or "").strip()
                          or owner.email.split("@")[0])
        result.append({
            "id": house.id,
            "name": _display_name(house, user),
            "role": member.role,
            "owner_name": owner_name,
            "is_own": house.owner_id == user.id,
        })
    return result


def households_payload(session: Session, user: User) -> dict:
    return {"households": households_list(session, user),
            "active_household_id": user.household_id}


def _join(session: Session, user: User, invite: HouseholdInvite) -> None:
    """Add a membership in the invited household (own one is kept)."""
    ensure_own_membership(session, user)
    member = _member_in(session, invite.household_id, user.id)
    if member is None:
        session.add(HouseholdMember(household_id=invite.household_id,
                                    user_id=user.id, role=invite.role))
    elif member.role != "owner":
        member.role = invite.role
    invite.status = "accepted"
    if user.status == "pending":
        user.status = "approved"  # the invite is the approval
    session.commit()


def join_invited_household(session: Session, user: User) -> bool:
    """Auto-join on signup: a pending invite for this email joins the
    new account to that household (in addition to its own personal
    one) and approves it. Returns joined."""
    ensure_own_membership(session, user)
    invite = (session.query(HouseholdInvite)
              .filter_by(email=user.email, status="pending")
              .order_by(HouseholdInvite.id).first())
    if invite is None:
        return False
    _join(session, user, invite)
    return True


def invite_member(session: Session, owner: User, email: str,
                  role: str) -> HouseholdInvite:
    """Owner of the active household invites an email. Members of
    other households may be invited; a member of this one may not.
    Existing pending accounts are approved by the invite; they still
    accept explicitly in Settings."""
    if role not in ROLES:
        raise HTTPException(400, "הרשאה לא תקינה")
    email = email.strip().lower()
    if email == owner.email:
        raise HTTPException(400, "אי אפשר להזמין את עצמך")
    house_id = owner.household_id
    existing_user = session.query(User).filter_by(email=email).first()
    if existing_user is not None:
        if _member_in(session, house_id, existing_user.id) is not None:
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
    # Land on the household just joined, as before multi-workspace.
    attach_context(session, user, invite.household_id)


def decline_invite(session: Session, user: User, invite_id: int) -> None:
    invite = session.get(HouseholdInvite, invite_id)
    if (invite is None or invite.status != "pending"
            or invite.email != user.email):
        raise HTTPException(404, "ההזמנה לא נמצאה")
    invite.status = "declined"
    session.commit()


def leave_household(session: Session, user: User) -> None:
    """Delete the active membership row only; own data is untouched."""
    house = session.get(Household, user.household_id)
    if user.household_role == "owner" or (house and house.owner_id == user.id):
        raise HTTPException(400, "בעל משק הבית לא יכול לעזוב אותו")
    member = _member_in(session, user.household_id, user.id)
    if member is not None:
        session.delete(member)
        session.commit()
    attach_context(session, user)


def _member_target(session: Session, owner: User, user_id: int):
    """Membership row of user_id in the owner's ACTIVE household."""
    if user_id == owner.id:
        raise HTTPException(400, "אי אפשר לשנות את בעל משק הבית")
    member = _member_in(session, owner.household_id, user_id)
    if member is None:
        raise HTTPException(404, "החבר לא נמצא במשק הבית")
    house = session.get(Household, owner.household_id)
    if house is not None and house.owner_id == user_id:
        raise HTTPException(400, "אי אפשר לשנות את בעל משק הבית")
    return member


def set_member_role(session: Session, owner: User, user_id: int,
                    role: str) -> None:
    if role not in ROLES:
        raise HTTPException(400, "הרשאה לא תקינה")
    _member_target(session, owner, user_id).role = role
    session.commit()


def remove_member(session: Session, owner: User, user_id: int) -> None:
    """Delete that membership row only; their own household remains."""
    session.delete(_member_target(session, owner, user_id))
    session.commit()


def revoke_invite(session: Session, owner: User, invite_id: int) -> None:
    invite = session.get(HouseholdInvite, invite_id)
    if invite is None or invite.household_id != owner.household_id:
        raise HTTPException(404, "ההזמנה לא נמצאה")
    invite.status = "revoked"
    session.commit()


def rename_household(session: Session, user: User, name: str) -> None:
    """Owner of the active household renames it (1-60 chars trimmed)."""
    house = session.get(Household, user.household_id)
    if (house is None or house.owner_id != user.id
            or user.household_role != "owner"):
        raise HTTPException(403, "רק בעל משק הבית יכול לשנות את השם")
    name = (name or "").strip()
    if not 1 <= len(name) <= 60:
        raise HTTPException(400, "השם חייב להיות בין 1 ל-60 תווים")
    house.name = name
    session.commit()


def household_state(session: Session, user: User) -> dict:
    """Active household: members, invites (owner only), invites
    waiting for me, plus the workspace list for switching."""
    house = session.get(Household, user.household_id)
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
    member_household_ids = {m.household_id for m in
                            session.query(HouseholdMember)
                            .filter_by(user_id=user.id).all()}
    waiting = []
    for inv in (session.query(HouseholdInvite)
                .filter_by(email=user.email, status="pending")
                .order_by(HouseholdInvite.id).all()):
        if inv.household_id in member_household_ids:
            continue
        inv_house = session.get(Household, inv.household_id)
        inviter = (session.get(User, inv_house.owner_id)
                   if inv_house else None)
        waiting.append({
            "id": inv.id, "role": inv.role,
            "from_name": inviter.name if inviter else None,
            "from_email": inviter.email if inviter else None,
        })
    return {
        "role": user.household_role,
        "is_owner": user.household_role == "owner",
        "name": _display_name(house, user) if house else None,
        "is_own": bool(house and house.owner_id == user.id),
        "households": households_list(session, user),
        "active_household_id": user.household_id,
        "members": members, "invites": invites,
        "waiting_invites": waiting,
    }


def delete_user_household_rows(session: Session, user: User) -> None:
    """Cleanup before an account is deleted (admin reject): its
    memberships everywhere, invites it sent, and households it owns
    with their member/invite rows. Other members keep their own
    households and memberships elsewhere untouched."""
    for house in session.query(Household).filter_by(owner_id=user.id).all():
        session.query(HouseholdInvite).filter_by(
            household_id=house.id).delete()
        session.query(HouseholdMember).filter_by(
            household_id=house.id).delete()
        session.delete(house)
    session.query(HouseholdInvite).filter_by(invited_by=user.id).delete()
    session.query(HouseholdMember).filter_by(user_id=user.id).delete()
    session.commit()

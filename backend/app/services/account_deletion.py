"""Permanent account deletion: user + owned households + all data.

FK-safe order inside one transaction. Owned households are deleted
with their data (members lose access); memberships in other people's
households are simply removed (leave). Invites to/from the user go too.
"""
from sqlalchemy.orm import Session

from ..domain.models import (
    BalanceItem, Budget, CategoryRule, CustomReminder, Goal, Household,
    HouseholdInvite, HouseholdMember, RecurringRule, ReminderLog,
    ReminderSettings, Transaction, User,
)
from .approval import is_admin

USER_DATA_MODELS = (
    Transaction, BalanceItem, Budget, RecurringRule, Goal,
    CategoryRule, ReminderSettings, ReminderLog, CustomReminder,
)


class AccountDeletionError(Exception):
    pass


def delete_account(session: Session, user: User) -> None:
    if is_admin(user) and session.query(User).filter(
            User.id != user.id).count() > 0:
        raise AccountDeletionError(
            "אתה מנהל המערכת ויש משתמשים נוספים. אי אפשר למחוק את "
            "חשבון המנהל כל עוד יש משתמשים אחרים במערכת.")
    owned_ids = [h.id for h in session.query(Household)
                 .filter(Household.owner_id == user.id).all()]
    try:
        if owned_ids:
            session.query(HouseholdInvite).filter(
                HouseholdInvite.household_id.in_(owned_ids)).delete(
                    synchronize_session=False)
            session.query(HouseholdMember).filter(
                HouseholdMember.household_id.in_(owned_ids)).delete(
                    synchronize_session=False)
        # Leave other households; drop invites sent by/to this user.
        session.query(HouseholdMember).filter(
            HouseholdMember.user_id == user.id).delete(
                synchronize_session=False)
        session.query(HouseholdInvite).filter(
            (HouseholdInvite.invited_by == user.id)
            | (HouseholdInvite.email == user.email)).delete(
                synchronize_session=False)
        for model in USER_DATA_MODELS:
            session.query(model).filter(
                model.user_id == user.id).delete(synchronize_session=False)
        if owned_ids:
            session.query(Household).filter(
                Household.id.in_(owned_ids)).delete(
                    synchronize_session=False)
        session.query(User).filter(User.id == user.id).delete(
            synchronize_session=False)
        session.commit()
    except Exception:
        session.rollback()
        raise

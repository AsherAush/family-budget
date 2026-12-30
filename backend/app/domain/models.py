"""ORM models. Persistence only, no business logic."""
from datetime import datetime

from sqlalchemy import Column, Date, DateTime, Float, ForeignKey, Integer, String, UniqueConstraint
from sqlalchemy.orm import relationship
from ..core.database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    email = Column(String, unique=True, index=True, nullable=False)
    # Display name (from Google sign-in); shown instead of the email.
    name = Column(String, nullable=True)
    password_hash = Column(String, nullable=False)
    # approved | pending | blocked. Existing rows migrate to
    # approved; new registrations are created pending explicitly.
    status = Column(String, default="approved", nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=True)
    reset_token_hash = Column(String, nullable=True)
    reset_expires_at = Column(DateTime, nullable=True)
    transactions = relationship("Transaction", back_populates="user")
    category_rules = relationship("CategoryRule", back_populates="user")

class Transaction(Base):
    __tablename__ = "transactions"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    type = Column(String, nullable=False)       # income | expense | saving
    category = Column(String, nullable=False)
    subcategory = Column(String, default="")
    amount = Column(Float, nullable=False)       # always positive
    note = Column(String, default="")
    date = Column(Date, nullable=False, index=True)
    source = Column(String, default="manual")    # manual | bank_import | invoice
    user = relationship("User", back_populates="transactions")

class BalanceItem(Base):
    __tablename__ = "balance_items"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    kind = Column(String, nullable=False)        # asset | liability
    name = Column(String, nullable=False)
    amount = Column(Float, nullable=False)


class Budget(Base):
    """Monthly spending limit per category (optionally subcategory)."""
    __tablename__ = "budgets"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    category = Column(String, nullable=False)
    subcategory = Column(String, default="")
    monthly_limit = Column(Float, nullable=False)

class RecurringRule(Base):
    """Fixed monthly income/expense generated on a day of month."""
    __tablename__ = "recurring_rules"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    type = Column(String, nullable=False)
    category = Column(String, nullable=False)
    subcategory = Column(String, default="")
    amount = Column(Float, nullable=False)
    note = Column(String, default="")
    day_of_month = Column(Integer, default=1)
    active = Column(Integer, default=1)


class Goal(Base):
    """Savings goal with target amount and current saved amount."""
    __tablename__ = "goals"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    name = Column(String, nullable=False)
    target_amount = Column(Float, nullable=False)
    saved_amount = Column(Float, default=0)
    target_date = Column(Date, nullable=True)


class CategoryRule(Base):
    """Learned per-user categorization: normalized description -> classification.

    Created/updated when the user manually re-categorizes a transaction;
    consulted on bank/invoice imports before the generic keyword rules.
    New table, so ``create_all`` in init_db() is the whole migration.
    """
    __tablename__ = "category_rules"
    __table_args__ = (UniqueConstraint("user_id", "pattern",
                                       name="uq_category_rules_user_pattern"),)
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    pattern = Column(String, nullable=False)     # normalized note/description
    type = Column(String, nullable=False)        # income | expense | saving
    category = Column(String, nullable=False)
    subcategory = Column(String, default="")
    user = relationship("User", back_populates="category_rules")

class Household(Base):
    """A family household: one owner's data, shared with members.

    Data rows stay scoped by the owner's user_id; members resolve to
    the owner id (see services.household.data_owner_id), so sharing
    needed no change to any data table.
    """
    __tablename__ = "households"
    id = Column(Integer, primary_key=True)
    owner_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    # Custom display name set by the owner; None = default label.
    name = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=True)

class HouseholdMember(Base):
    """Membership of one user in one household; a user may belong to
    several households at once (their own personal one plus shared
    ones) and switches the active workspace per request.

    role: owner | editor | viewer (per household).
    """
    __tablename__ = "household_members"
    __table_args__ = (UniqueConstraint(
        "household_id", "user_id",
        name="uq_household_member_household_user"),)
    id = Column(Integer, primary_key=True)
    household_id = Column(Integer, ForeignKey("households.id"), index=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    role = Column(String, nullable=False, default="editor")
    created_at = Column(DateTime, default=datetime.utcnow, nullable=True)

class HouseholdInvite(Base):
    """Owner's invitation to an email, with the role it grants.

    status: pending | accepted | declined | revoked. A brand-new
    account registering with an invited email joins automatically
    (the invite is also its approval); an existing account accepts
    explicitly in Settings.
    """
    __tablename__ = "household_invites"
    __table_args__ = (UniqueConstraint("household_id", "email",
                                       name="uq_household_invite_email"),)
    id = Column(Integer, primary_key=True)
    household_id = Column(Integer, ForeignKey("households.id"), index=True, nullable=False)
    email = Column(String, index=True, nullable=False)
    role = Column(String, nullable=False, default="editor")
    status = Column(String, nullable=False, default="pending")
    invited_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=True)

class ReminderSettings(Base):
    """Per-user email reminder preferences (one row per user)."""
    __tablename__ = "reminder_settings"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, unique=True, nullable=False)
    daily_enabled = Column(Integer, default=0, nullable=False)
    daily_time = Column(String, default="20:00", nullable=False)
    friday_enabled = Column(Integer, default=1, nullable=False)
    friday_time = Column(String, default="10:00", nullable=False)
    budget_alert_enabled = Column(Integer, default=1, nullable=False)
    recurring_alert_enabled = Column(Integer, default=1, nullable=False)
    monthly_summary_enabled = Column(Integer, default=1, nullable=False)
    income_alert_enabled = Column(Integer, default=0, nullable=False)
    backup_enabled = Column(Integer, default=0, nullable=False)
    backup_weekday = Column(Integer, default=4, nullable=False)  # Mon=0..Sun=6, Fri=4
    backup_time = Column(String, default="09:00", nullable=False)

class ReminderLog(Base):
    """Idempotency ledger: one send per user/type/period key."""
    __tablename__ = "reminder_logs"
    __table_args__ = (UniqueConstraint("user_id", "kind", "period_key",
                                       name="uq_reminder_log"),)
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    kind = Column(String, nullable=False)
    period_key = Column(String, nullable=False)
    sent_at = Column(DateTime, default=datetime.utcnow, nullable=True)

class CustomReminder(Base):
    """User-created email reminder (plain text or month data)."""
    __tablename__ = "custom_reminders"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    text = Column(String, default="", nullable=False)
    kind = Column(String, default="plain", nullable=False)  # plain|month_current|month_previous
    schedule = Column(String, default="weekly", nullable=False)  # weekly|monthly|once
    weekday = Column(Integer, nullable=True)       # Mon=0..Sun=6 (weekly)
    day_of_month = Column(Integer, nullable=True)  # 1..31, clamped (monthly)
    once_date = Column(Date, nullable=True)        # one-time date
    time = Column(String, default="09:00", nullable=False)
    enabled = Column(Integer, default=1, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=True)

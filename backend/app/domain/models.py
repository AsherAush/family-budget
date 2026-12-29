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

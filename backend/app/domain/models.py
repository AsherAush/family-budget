"""ORM models. Persistence only, no business logic."""
from sqlalchemy import Column, Date, DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import relationship
from ..core.database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    reset_token_hash = Column(String, nullable=True)
    reset_expires_at = Column(DateTime, nullable=True)
    transactions = relationship("Transaction", back_populates="user")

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

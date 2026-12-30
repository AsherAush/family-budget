from typing import Literal
"""API input schemas and output serializers."""
from datetime import date as date_type
from pydantic import BaseModel, EmailStr, Field, field_validator
from .models import CategoryRule, Transaction

class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)

class GoogleLoginIn(BaseModel):
    credential: str = Field(min_length=10)

class TransactionIn(BaseModel):
    type: Literal["income","expense","saving"]
    category: str = Field(max_length=100)
    subcategory: str = ""
    amount: float = Field(gt=0)
    note: str = ""
    date: date_type

class BalanceIn(BaseModel):
    kind: str
    name: str
    amount: float = Field(ge=0)

def transaction_out(t: Transaction) -> dict:
    return {"id": t.id, "type": t.type, "category": t.category,
            "subcategory": t.subcategory or "", "amount": t.amount,
            "note": t.note, "date": t.date.isoformat(), "source": t.source}

def category_rule_out(r: CategoryRule) -> dict:
    return {"id": r.id, "pattern": r.pattern, "type": r.type,
            "category": r.category, "subcategory": r.subcategory or ""}


class TransactionPatch(BaseModel):
    type: str | None = None
    category: str | None = None
    subcategory: str | None = None
    amount: float | None = Field(default=None, gt=0)
    note: str | None = None
    date: date_type | None = None

class BudgetIn(BaseModel):
    category: str
    subcategory: str = ""
    monthly_limit: float = Field(gt=0)

class RecurringIn(BaseModel):
    type: Literal["income","expense","saving"]
    category: str = Field(max_length=100)
    subcategory: str = ""
    amount: float = Field(gt=0)
    note: str = ""
    day_of_month: int = Field(default=1, ge=1, le=28)


class ChangePasswordIn(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8)

class DeleteAccountIn(BaseModel):
    email: EmailStr
    confirmation: str

class ForgotPasswordIn(BaseModel):
    email: str

class ResetPasswordIn(BaseModel):
    token: str
    new_password: str = Field(min_length=8)


class GoalIn(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    target_amount: float = Field(gt=0)
    saved_amount: float = Field(default=0, ge=0)
    target_date: date_type | None = None

class GoalPatch(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=80)
    target_amount: float | None = Field(default=None, gt=0)
    saved_amount: float | None = Field(default=None, ge=0)
    target_date: date_type | None = None

class HouseholdInviteIn(BaseModel):
    email: EmailStr
    role: Literal["editor", "viewer"] = "editor"

class HouseholdRoleIn(BaseModel):
    role: Literal["editor", "viewer"]


class HouseholdNameIn(BaseModel):
    name: str = Field(min_length=1, max_length=60)

    @field_validator("name", mode="before")
    @classmethod
    def _trim(cls, value):
        return value.strip() if isinstance(value, str) else value

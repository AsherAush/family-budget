"""API input schemas and output serializers."""
from datetime import date as date_type
from pydantic import BaseModel, EmailStr, Field
from .models import Transaction

class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)

class TransactionIn(BaseModel):
    type: str
    category: str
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
    type: str
    category: str
    subcategory: str = ""
    amount: float = Field(gt=0)
    note: str = ""
    day_of_month: int = Field(default=1, ge=1, le=28)


class ChangePasswordIn(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8)

class ForgotPasswordIn(BaseModel):
    email: str

class ResetPasswordIn(BaseModel):
    token: str
    new_password: str = Field(min_length=8)

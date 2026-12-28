"""API input schemas and output serializers."""
from datetime import date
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
    date: date

class BalanceIn(BaseModel):
    kind: str
    name: str
    amount: float = Field(ge=0)

def transaction_out(t: Transaction) -> dict:
    return {"id": t.id, "type": t.type, "category": t.category,
            "subcategory": t.subcategory or "", "amount": t.amount,
            "note": t.note, "date": t.date.isoformat(), "source": t.source}

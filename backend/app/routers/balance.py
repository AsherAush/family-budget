"""Balance sheet (assets vs liabilities) and annual summary endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..core.database import get_db
from ..core.security import current_user
from ..domain.models import BalanceItem, User
from ..domain.schemas import BalanceIn
from ..repositories.repositories import BalanceRepository, TransactionRepository
from ..services.reports import annual_summary, balance_summary

router = APIRouter(tags=["balance"])

@router.get("/balance")
def get_balance(user: User = Depends(current_user), session: Session = Depends(get_db)):
    return balance_summary(BalanceRepository(session).list_for_user(user.data_owner_id))

@router.post("/balance")
def add_balance(body: BalanceIn, user: User = Depends(current_user),
                session: Session = Depends(get_db)):
    if body.kind not in ("asset", "liability"):
        raise HTTPException(400, "kind must be asset or liability")
    item = BalanceRepository(session).add(BalanceItem(user_id=user.data_owner_id, **body.model_dump()))
    return {"id": item.id, "kind": item.kind, "name": item.name, "amount": item.amount}

@router.delete("/balance/{item_id}")
def delete_balance(item_id: int, user: User = Depends(current_user),
                   session: Session = Depends(get_db)):
    if not BalanceRepository(session).delete_owned(item_id, user.data_owner_id):
        raise HTTPException(404, "Not found")
    return {"ok": True}

@router.get("/annual/{year}")
def annual(year: int, user: User = Depends(current_user), session: Session = Depends(get_db)):
    rows = [t for t in TransactionRepository(session).list_for_user(user.data_owner_id) if t.date.year == year]
    return annual_summary(rows, year)

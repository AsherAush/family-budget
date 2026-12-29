"""Transactions, structure, monthly summary endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..core.database import get_db
from ..core.security import current_user
from ..domain.models import Transaction, User
from ..domain.schemas import TransactionIn, transaction_out
from ..repositories.repositories import (BalanceRepository, CategoryRuleRepository,
                                         TransactionRepository)
from ..services.categorize import STRUCTURE
from ..services.reports import monthly_summary

router = APIRouter(tags=["transactions"])

@router.get("/structure")
def structure():
    return STRUCTURE

@router.get("/transactions")
def list_transactions(month: str | None = None, user: User = Depends(current_user),
                      session: Session = Depends(get_db)):
    rows = TransactionRepository(session).list_for_user(user.data_owner_id)
    if month:
        rows = [t for t in rows if t.date.isoformat().startswith(month)]
    return [transaction_out(t) for t in rows]

@router.post("/transactions")
def create_transaction(body: TransactionIn, user: User = Depends(current_user),
                       session: Session = Depends(get_db)):
    tx = TransactionRepository(session).add(Transaction(user_id=user.data_owner_id, **body.model_dump()))
    return transaction_out(tx)

@router.delete("/transactions/{tx_id}")
def delete_transaction(tx_id: int, user: User = Depends(current_user),
                       session: Session = Depends(get_db)):
    if not TransactionRepository(session).delete_owned(tx_id, user.data_owner_id):
        raise HTTPException(404, "Not found")
    return {"ok": True}

@router.get("/summary/{month}")
def summary(month: str, user: User = Depends(current_user), session: Session = Depends(get_db)):
    rows = [t for t in TransactionRepository(session).list_for_user(user.data_owner_id)
            if t.date.isoformat().startswith(month)]
    return monthly_summary(rows)


@router.delete("/data/imported")
def delete_imported(user: User = Depends(current_user), session: Session = Depends(get_db)):
    """Permanently delete everything that came from bank/invoice imports."""
    repo = TransactionRepository(session)
    deleted = repo.delete_by_source(user.data_owner_id, "bank_import") + repo.delete_by_source(user.data_owner_id, "invoice")
    return {"deleted": deleted}

@router.delete("/data/all")
def delete_all_data(user: User = Depends(current_user), session: Session = Depends(get_db)):
    """Permanently delete ALL user data: transactions + balance items."""
    deleted_tx = TransactionRepository(session).delete_all(user.data_owner_id)
    deleted_balance = BalanceRepository(session).delete_all(user.data_owner_id)
    deleted_rules = CategoryRuleRepository(session).delete_all(user.data_owner_id)
    return {"deleted_transactions": deleted_tx, "deleted_balance_items": deleted_balance,
            "deleted_category_rules": deleted_rules}

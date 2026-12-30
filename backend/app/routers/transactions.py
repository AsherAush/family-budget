"""Transactions, structure, monthly summary endpoints."""
from fastapi import APIRouter, Body, Depends, HTTPException
import threading
from sqlalchemy.orm import Session
from ..core.database import get_db
from ..core.security import current_user
from ..domain.models import Transaction, User
from ..domain.schemas import TransactionIn, transaction_out
from ..repositories.repositories import (BalanceRepository, CategoryRuleRepository,
                                         TransactionRepository)
from ..services.categorize import STRUCTURE, suggest_category
from ..services.category_rules import CategoryRuleService, match_rules
from ..services.reports import monthly_summary

router = APIRouter(tags=["transactions"])

@router.get("/structure")
def structure():
    return STRUCTURE

@router.get("/transactions")
def list_transactions(month: str | None = None, q: str | None = None,
                      user: User = Depends(current_user),
                      session: Session = Depends(get_db)):
    """month filters one month; q searches ALL months (note/category/
    subcategory/amount). Both may combine."""
    rows = TransactionRepository(session).list_for_user(user.data_owner_id)
    if month:
        rows = [t for t in rows if t.date.isoformat().startswith(month)]
    if q:
        needle = q.strip().lower()
        rows = [t for t in rows if needle in " ".join(
            [t.note or "", t.category, t.subcategory or "", str(t.amount)]).lower()]
        rows.sort(key=lambda t: t.date, reverse=True)
    return [transaction_out(t) for t in rows]

@router.post("/transactions/bulk-delete")
def bulk_delete(ids: list[int] = Body(..., embed=True),
                user: User = Depends(current_user),
                session: Session = Depends(get_db)):
    repo = TransactionRepository(session)
    deleted = sum(1 for tx_id in ids[:500]
                  if repo.delete_owned(tx_id, user.data_owner_id))
    return {"deleted": deleted}

@router.get("/categorize/suggest")
def categorize_suggest(q: str = "", user: User = Depends(current_user),
                       session: Session = Depends(get_db)):
    """Smart-field suggestion: learned rules first, then dictionary."""
    rules = CategoryRuleRepository(session).list_for_user(user.data_owner_id)
    learned = match_rules(rules, q)
    if learned:
        tx_type, category, subcategory = learned
        return {"type": tx_type, "category": category, "subcategory": subcategory,
                "source": "learned", "confidence": 0.99}
    return suggest_category(q)

@router.post("/transactions")
def create_transaction(body: TransactionIn, user: User = Depends(current_user),
                       session: Session = Depends(get_db)):
    tx = TransactionRepository(session).add(Transaction(user_id=user.data_owner_id, **body.model_dump()))
    # Saving with a store/expense name teaches the smart field: next
    # time this name is typed, this classification is suggested.
    if (tx.note or "").strip():
        CategoryRuleService(CategoryRuleRepository(session)).learn(
            user.data_owner_id, tx.note, tx.type, tx.category, tx.subcategory)
    if tx.type == "income":
        from ..core.database import SessionLocal
        from ..services.reminders import notify_income
        def _notify(user_id=user.id, tx_id=tx.id):
            sess = SessionLocal()
            try:
                u = sess.query(User).get(user_id)
                t = sess.query(Transaction).get(tx_id)
                if u and t: notify_income(sess, u, t)
            except Exception: pass
            finally: sess.close()
        threading.Thread(target=_notify, daemon=True).start()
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

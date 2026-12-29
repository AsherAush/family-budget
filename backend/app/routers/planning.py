"""Budgets, recurring rules, insights, CSV export, transaction edit,
learned category rules."""
import csv, io
from datetime import date
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import PlainTextResponse
from sqlalchemy.orm import Session
from ..core.database import get_db
from ..core.security import current_user
from ..domain.models import RecurringRule, Transaction, User
from ..domain.schemas import (BudgetIn, RecurringIn, TransactionPatch,
                              category_rule_out, transaction_out)
from ..repositories.repositories import (BudgetRepository, CategoryRuleRepository,
                                         RecurringRepository, TransactionRepository)
from ..services.category_rules import CategoryRuleService
from ..services.insights import insights as build_insights

router = APIRouter(tags=["planning"])

@router.patch("/transactions/{tx_id}")
def patch_transaction(tx_id: int, body: TransactionPatch, user: User = Depends(current_user),
                      session: Session = Depends(get_db)):
    repo = TransactionRepository(session)
    existing = repo.get_owned(tx_id, user.data_owner_id)
    if not existing: raise HTTPException(404, "Not found")
    before = {"type": existing.type, "category": existing.category,
              "subcategory": existing.subcategory or ""}
    tx = repo.update_owned(tx_id, user.data_owner_id, body.model_dump(exclude_none=True))
    # Manual re-categorization teaches a per-user rule for future imports.
    CategoryRuleService(CategoryRuleRepository(session)).learn_from_edit(user.data_owner_id, before, tx)
    return transaction_out(tx)

@router.get("/category-rules")
def list_category_rules(user: User = Depends(current_user), session: Session = Depends(get_db)):
    """Rules learned from this user's manual re-categorizations."""
    return [category_rule_out(r) for r in CategoryRuleRepository(session).list_for_user(user.data_owner_id)]

@router.delete("/category-rules/{rule_id}")
def delete_category_rule(rule_id: int, user: User = Depends(current_user),
                         session: Session = Depends(get_db)):
    if not CategoryRuleRepository(session).delete_owned(rule_id, user.data_owner_id):
        raise HTTPException(404, "Not found")
    return {"ok": True}

@router.get("/budgets")
def list_budgets(month: str, user: User = Depends(current_user), session: Session = Depends(get_db)):
    budgets = BudgetRepository(session).list_for_user(user.data_owner_id)
    rows = [t for t in TransactionRepository(session).list_for_user(user.data_owner_id)
            if t.date.isoformat().startswith(month) and t.type == "expense"]
    out = []
    for b in budgets:
        spent = sum(t.amount for t in rows if t.category == b.category
                    and (not b.subcategory or (t.subcategory or "") == b.subcategory))
        out.append({"id": b.id, "category": b.category, "subcategory": b.subcategory,
                    "monthly_limit": b.monthly_limit, "spent": spent,
                    "remaining": b.monthly_limit - spent,
                    "percent": round(spent / b.monthly_limit * 100) if b.monthly_limit else 0})
    return out

@router.post("/budgets")
def upsert_budget(body: BudgetIn, user: User = Depends(current_user),
                  session: Session = Depends(get_db)):
    b = BudgetRepository(session).upsert(user.data_owner_id, body.category, body.subcategory, body.monthly_limit)
    return {"id": b.id, "category": b.category, "subcategory": b.subcategory,
            "monthly_limit": b.monthly_limit}

@router.delete("/budgets/{budget_id}")
def delete_budget(budget_id: int, user: User = Depends(current_user),
                  session: Session = Depends(get_db)):
    if not BudgetRepository(session).delete_owned(budget_id, user.data_owner_id):
        raise HTTPException(404, "Not found")
    return {"ok": True}

@router.get("/recurring")
def list_recurring(user: User = Depends(current_user), session: Session = Depends(get_db)):
    return [{"id": r.id, "type": r.type, "category": r.category, "subcategory": r.subcategory,
             "amount": r.amount, "note": r.note, "day_of_month": r.day_of_month,
             "active": bool(r.active)}
            for r in RecurringRepository(session).list_for_user(user.data_owner_id)]

@router.post("/recurring")
def add_recurring(body: RecurringIn, user: User = Depends(current_user),
                  session: Session = Depends(get_db)):
    r = RecurringRepository(session).add(RecurringRule(user_id=user.data_owner_id, **body.model_dump()))
    return {"id": r.id}

@router.delete("/recurring/{rule_id}")
def delete_recurring(rule_id: int, user: User = Depends(current_user),
                     session: Session = Depends(get_db)):
    if not RecurringRepository(session).delete_owned(rule_id, user.data_owner_id):
        raise HTTPException(404, "Not found")
    return {"ok": True}

@router.post("/recurring/generate/{month}")
def generate_recurring(month: str, user: User = Depends(current_user),
                       session: Session = Depends(get_db)):
    """Create this month's transactions from active recurring rules (idempotent)."""
    try:
        year, mon = int(month[:4]), int(month[5:7])
        if len(month) != 7 or month[4] != "-" or not 1 <= mon <= 12:
            raise ValueError
    except (ValueError, IndexError):
        raise HTTPException(422, "month must be YYYY-MM")
    tx_repo = TransactionRepository(session)
    created = 0
    for r in RecurringRepository(session).list_for_user(user.data_owner_id):
        if not r.active: continue
        d = date(year, mon, min(r.day_of_month, 28))
        note = r.note or f"קבוע: {r.subcategory or r.category}"
        if tx_repo.exists(user.data_owner_id, d, r.amount, note): continue
        tx_repo.add(Transaction(user_id=user.data_owner_id, type=r.type, category=r.category,
                                subcategory=r.subcategory, amount=r.amount, note=note,
                                date=d, source="recurring"))
        created += 1
    return {"created": created}

@router.get("/insights/{month}")
def get_insights(month: str, user: User = Depends(current_user), session: Session = Depends(get_db)):
    return build_insights(TransactionRepository(session).list_for_user(user.data_owner_id), month)

@router.get("/export.csv")
def export_csv(user: User = Depends(current_user), session: Session = Depends(get_db)):
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["date", "type", "category", "subcategory", "amount", "note", "source"])
    for t in TransactionRepository(session).list_for_user(user.data_owner_id):
        w.writerow([t.date.isoformat(), t.type, t.category, t.subcategory or "",
                    t.amount, t.note, t.source])
    return PlainTextResponse("\ufeff" + buf.getvalue(), media_type="text/csv",
                             headers={"Content-Disposition": "attachment; filename=budget-export.csv"})

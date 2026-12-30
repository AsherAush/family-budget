"""Savings goals CRUD."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..core.database import get_db
from ..core.security import current_user
from ..domain.models import Goal, User
from ..domain.schemas import GoalIn, GoalPatch
from ..repositories.repositories import GoalRepository

router = APIRouter(tags=["goals"])

def out(g, monthly_saving=None):
    from datetime import date as _date
    remaining = max(g.target_amount - g.saved_amount, 0)
    forecast = {"monthly_needed": None, "eta_months": None, "on_track": None}
    if remaining > 0 and g.target_date:
        days = (g.target_date - _date.today()).days
        forecast["monthly_needed"] = round(remaining / max(days / 30.44, 1/30.44)) if days > 0 else remaining
        forecast["on_track"] = bool(monthly_saving and monthly_saving >= forecast["monthly_needed"]) if days > 0 else False
    if remaining > 0 and monthly_saving:
        forecast["eta_months"] = round(remaining / monthly_saving, 1)
    if remaining <= 0:
        forecast["on_track"] = True
    return {"id": g.id, "name": g.name, "target_amount": g.target_amount,
            "saved_amount": g.saved_amount,
            "percent": round(g.saved_amount / g.target_amount * 100) if g.target_amount else 0,
            "remaining": max(g.target_amount - g.saved_amount, 0),
            "target_date": g.target_date.isoformat() if g.target_date else None, **forecast}

@router.get("/goals")
def list_goals(user: User = Depends(current_user), session: Session = Depends(get_db)):
    from ..domain.models import Transaction
    from datetime import date as _date
    rows = session.query(Transaction).filter_by(user_id=user.data_owner_id, type="saving").all()
    months = sorted({t.date.isoformat()[:7] for t in rows})[-3:]
    monthly = (sum(t.amount for t in rows if t.date.isoformat()[:7] in months) / len(months)) if months else None
    return [out(g, monthly) for g in GoalRepository(session).list_for_user(user.data_owner_id)]

@router.post("/goals")
def add_goal(body: GoalIn, user: User = Depends(current_user), session: Session = Depends(get_db)):
    return out(GoalRepository(session).add(Goal(user_id=user.data_owner_id, **body.model_dump())))

@router.patch("/goals/{goal_id}")
def patch_goal(goal_id: int, body: GoalPatch, user: User = Depends(current_user),
               session: Session = Depends(get_db)):
    g = GoalRepository(session).update_owned(goal_id, user.data_owner_id, body.model_dump(exclude_none=True))
    if not g: raise HTTPException(404, "Not found")
    return out(g)

@router.delete("/goals/{goal_id}")
def delete_goal(goal_id: int, user: User = Depends(current_user), session: Session = Depends(get_db)):
    if not GoalRepository(session).delete_owned(goal_id, user.data_owner_id):
        raise HTTPException(404, "Not found")
    return {"ok": True}

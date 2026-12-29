"""Savings goals CRUD."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..core.database import get_db
from ..core.security import current_user
from ..domain.models import Goal, User
from ..domain.schemas import GoalIn, GoalPatch
from ..repositories.repositories import GoalRepository

router = APIRouter(tags=["goals"])

def out(g):
    return {"id": g.id, "name": g.name, "target_amount": g.target_amount,
            "saved_amount": g.saved_amount,
            "percent": round(g.saved_amount / g.target_amount * 100) if g.target_amount else 0,
            "remaining": max(g.target_amount - g.saved_amount, 0),
            "target_date": g.target_date.isoformat() if g.target_date else None}

@router.get("/goals")
def list_goals(user: User = Depends(current_user), session: Session = Depends(get_db)):
    return [out(g) for g in GoalRepository(session).list_for_user(user.data_owner_id)]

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

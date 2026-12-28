"""Auth endpoints: thin HTTP layer over repositories + security."""
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from ..core.database import get_db
from ..core.security import hash_password, make_token, verify_password
from ..domain.models import User
from ..domain.schemas import RegisterIn
from ..repositories.repositories import UserRepository

router = APIRouter(tags=["auth"])

@router.post("/auth/register")
def register(body: RegisterIn, session: Session = Depends(get_db)):
    repo = UserRepository(session)
    if repo.by_email(body.email):
        raise HTTPException(400, "Email already registered")
    user = repo.add(User(email=body.email, password_hash=hash_password(body.password)))
    return {"access_token": make_token(user.id), "token_type": "bearer"}

@router.post("/auth/login")
def login(form: OAuth2PasswordRequestForm = Depends(), session: Session = Depends(get_db)):
    user = UserRepository(session).by_email(form.username)
    if not user or not verify_password(form.password, user.password_hash):
        raise HTTPException(401, "Wrong email or password")
    return {"access_token": make_token(user.id), "token_type": "bearer"}

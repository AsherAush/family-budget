"""Composition root: wires config, DB, middleware and routers. Nothing else."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .core.config import settings
from .core.database import init_db
from .core.middleware import AuthRateLimitMiddleware, SecurityHeadersMiddleware
from .routers import auth, balance, goals, imports, planning, transactions

init_db()
app = FastAPI(title="Family Budget API")
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(AuthRateLimitMiddleware)
app.add_middleware(CORSMiddleware, allow_origins=list(settings.cors_origins),
                   allow_methods=["*"], allow_headers=["*"])

@app.get("/health")
def health():
    return {"ok": True}

for router in (auth.router, transactions.router, imports.router, balance.router, planning.router, goals.router):
    app.include_router(router)

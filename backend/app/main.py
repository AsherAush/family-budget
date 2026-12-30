"""Composition root: wires config, DB, middleware and routers. Nothing else."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .core.config import settings
from .core.database import init_db
from .core.middleware import AuthRateLimitMiddleware, SecurityHeadersMiddleware
from .core.static_site import mount_static_site
from .routers import (admin, auth, backup, balance, goals, household,
                      imports, planning, reminders, reports, transactions)

init_db()
app = FastAPI(title="Family Budget API")
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(AuthRateLimitMiddleware)
app.add_middleware(CORSMiddleware, allow_origins=list(settings.cors_origins),
                   allow_methods=["*"], allow_headers=["*"])

@app.get("/health")
@app.get("/api/health")
def health():
    return {"ok": True}

for router in (auth.router, admin.router, transactions.router, imports.router, balance.router, planning.router, goals.router, backup.router, household.router, reminders.router, reports.router):
    app.include_router(router)
    app.include_router(router, prefix="/api")

# Cloud single-service mode: serve the React build if present (no-op locally).
mount_static_site(app, settings.static_dir)

from .core.database import SessionLocal
from .services.reminders import start_scheduler
start_scheduler(SessionLocal)

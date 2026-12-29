"""Full backup export/import endpoints (owner-scoped)."""
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from ..core.database import get_db
from ..core.security import current_user
from ..domain.models import User
from ..services.backup import BackupError, export_backup, import_backup

router = APIRouter(tags=["backup"])


@router.get("/backup/export")
def export_all(user: User = Depends(current_user),
               session: Session = Depends(get_db)):
    return JSONResponse(
        export_backup(session, user.data_owner_id),
        headers={"Content-Disposition":
                 "attachment; filename=family-budget-backup.json"})


@router.post("/backup/import")
async def import_all(request: Request, user: User = Depends(current_user),
                     session: Session = Depends(get_db)):
    try:
        body = await request.json()
    except Exception:
        raise HTTPException(422, "קובץ הגיבוי אינו JSON תקין")
    if not isinstance(body, dict):
        raise HTTPException(422, "קובץ הגיבוי אינו תקין")
    try:
        return import_backup(session, user.data_owner_id, body.get("backup"),
                             body.get("mode", "merge"))
    except BackupError as exc:
        raise HTTPException(422, f"קובץ הגיבוי אינו תקין: {exc}")

"""File import endpoints: delegate to import services."""
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session
from ..core.database import get_db
from ..core.security import current_user
from ..domain.models import User
from ..repositories.repositories import CategoryRuleRepository, TransactionRepository
from ..services.category_rules import CategoryRuleService
from ..services.imports import BankImportService, InvoiceImportService

router = APIRouter(tags=["imports"])

@router.post("/import/bank-csv")
async def import_bank(file: UploadFile = File(...), user: User = Depends(current_user),
                      session: Session = Depends(get_db)):
    service = BankImportService(TransactionRepository(session),
                                CategoryRuleService(CategoryRuleRepository(session)))
    return service.import_file(user.data_owner_id, file.filename or "", await read_limited(file))

@router.post("/import/excel")
async def import_excel(year: int | None = None, file: UploadFile = File(...),
                       user: User = Depends(current_user),
                       session: Session = Depends(get_db)):
    from datetime import date as _date
    from ..services.excel_import import import_tradingil
    try:
        return import_tradingil(session, user.data_owner_id,
                                await read_limited(file), year or _date.today().year)
    except Exception:
        session.rollback()
        raise HTTPException(422, "לא הצלחתי לקרוא את קובץ האקסל")

@router.post("/import/invoice")
async def import_invoice(file: UploadFile = File(...), user: User = Depends(current_user),
                         session: Session = Depends(get_db)):
    service = InvoiceImportService(TransactionRepository(session),
                                   CategoryRuleService(CategoryRuleRepository(session)))
    return service.import_file(user.data_owner_id, file.filename or "", await read_limited(file))


MAX_UPLOAD = 15 * 1024 * 1024  # 15 MB
async def read_limited(file: UploadFile) -> bytes:
    data = await file.read(MAX_UPLOAD + 1)
    if len(data) > MAX_UPLOAD:
        raise HTTPException(413, "File too large (max 15MB)")
    return data

"""File import endpoints: delegate to import services."""
from fastapi import APIRouter, Depends, File, UploadFile
from sqlalchemy.orm import Session
from ..core.database import get_db
from ..core.security import current_user
from ..domain.models import User
from ..repositories.repositories import TransactionRepository
from ..services.imports import BankImportService, InvoiceImportService

router = APIRouter(tags=["imports"])

@router.post("/import/bank-csv")
async def import_bank(file: UploadFile = File(...), user: User = Depends(current_user),
                      session: Session = Depends(get_db)):
    service = BankImportService(TransactionRepository(session))
    return service.import_file(user.id, file.filename or "", await file.read())

@router.post("/import/invoice")
async def import_invoice(file: UploadFile = File(...), user: User = Depends(current_user),
                         session: Session = Depends(get_db)):
    service = InvoiceImportService(TransactionRepository(session))
    return service.import_file(user.id, file.filename or "", await file.read())

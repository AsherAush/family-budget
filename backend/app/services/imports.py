"""Import use-cases: bank statement file / invoice file -> transactions.
Depends on parsing + categorize + repository abstractions only."""
from datetime import datetime
from ..core.config import settings
from ..domain.models import Transaction
from ..domain.schemas import transaction_out
from .categorize import categorize
from .parsing import (AMOUNT_KEYS, CREDIT_KEYS, DATE_KEYS, DEBIT_KEYS, DESC_KEYS,
                      extract_text, invoice_amount, invoice_date, is_bank_statement,
                      parse_amount, parse_date, pick, rows_from_upload)

class BankImportService:
    def __init__(self, tx_repo): self.tx_repo = tx_repo

    def import_file(self, user_id: int, filename: str, data: bytes) -> dict:
        created, skipped, txs = 0, 0, []
        for row in rows_from_upload(filename or "", data):
            d = parse_date(pick(row, DATE_KEYS) or "")
            desc = pick(row, DESC_KEYS) or ""
            amount = parse_amount(pick(row, AMOUNT_KEYS))
            if amount is None:
                debit = parse_amount(pick(row, DEBIT_KEYS))
                credit = parse_amount(pick(row, CREDIT_KEYS))
                amount = (credit or 0) - abs(debit or 0) if (debit or credit) else None
            if not d or not amount:
                skipped += 1; continue
            if self.tx_repo.exists(user_id, d, abs(amount), desc.strip()):
                skipped += 1; continue
            tx_type, category, subcategory = categorize(desc, amount)
            txs.append(Transaction(user_id=user_id, type=tx_type, category=category,
                                   subcategory=subcategory, amount=abs(amount),
                                   note=desc.strip(), date=d, source="bank_import"))
            created += 1
        self.tx_repo.add_many(txs)
        return {"created": created, "skipped": skipped}

class InvoiceImportService:
    def __init__(self, tx_repo): self.tx_repo = tx_repo

    def import_file(self, user_id: int, filename: str, data: bytes) -> dict:
        dest = settings.upload_dir / f"{user_id}-{datetime.utcnow():%Y%m%d%H%M%S}-{filename}"
        dest.write_bytes(data)
        text = extract_text(filename or "", data)
        if is_bank_statement(text):
            return {"saved_as": dest.name, "status": "wrong_box",
                    "message": "זה דף פירוט בנק, לא חשבונית. העלה אותו לתיבה של הבנק למעלה, שם הוא יתפרק לתנועות."}
        amount = invoice_amount(text)
        tx_type, category, subcategory = categorize((filename or "") + " " + text, -(amount or 1))
        if tx_type == "income":
            tx_type, category, subcategory = "expense", "אחרות / חריגות", "אחר"
        if not amount:
            return {"saved_as": dest.name, "status": "needs_confirmation",
                    "suggested_type": tx_type, "suggested_category": category,
                    "message": "לא הצלחתי לקרוא סכום מהחשבונית. הוסף אותה ידנית למעלה."}
        tx = self.tx_repo.add(Transaction(
            user_id=user_id, type=tx_type, category=category, subcategory=subcategory,
            amount=amount, note=f"חשבונית: {filename}", date=invoice_date(text), source="invoice"))
        return {"status": "created", "transaction": transaction_out(tx)}

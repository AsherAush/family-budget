"""Import the old TradingIL Excel template.

Month sheets (ינואר..דצמבר), each a grid of subcategory label with its
amount two columns later. Non-zero amounts become one transaction per
subcategory per month (dated the 1st), mapped through STRUCTURE;
totals (סה"כ...) are skipped. Dedupe on natural key, so re-importing
the same file adds nothing.
"""
import io
from datetime import date

from ..domain.models import Transaction
from .categorize import STRUCTURE

MONTHS = ["ינואר","פברואר","מרץ","אפריל","מאי","יוני","יולי",
          "אוגוסט","ספטמבר","אוקטובר","נובמבר","דצמבר"]
SUB_TO_CAT = {}
for tx_type, cats in STRUCTURE.items():
    for category, subs in cats.items():
        for sub in subs:
            SUB_TO_CAT[sub.strip()] = (tx_type, category)

def import_tradingil(session, user_id, data: bytes, year: int):
    import openpyxl
    wb = openpyxl.load_workbook(io.BytesIO(data), data_only=True, read_only=True)
    existing = {(t.date.isoformat(), t.type, t.category, t.subcategory or "", t.amount)
                for t in session.query(Transaction).filter_by(user_id=user_id).all()}
    imported = skipped = 0
    for month_idx, sheet_name in enumerate(MONTHS, start=1):
        if sheet_name not in wb.sheetnames:
            continue
        ws = wb[sheet_name]
        for row in ws.iter_rows(values_only=True):
            for i, cell in enumerate(row):
                if not isinstance(cell, str):
                    continue
                label = cell.strip()
                if label not in SUB_TO_CAT or label.startswith('סה"כ'):
                    continue
                amount = None
                for j in range(i + 1, min(i + 4, len(row))):
                    if isinstance(row[j], (int, float)) and not isinstance(row[j], bool):
                        amount = float(row[j]); break
                if not amount:
                    continue
                tx_type, category = SUB_TO_CAT[label]
                tx_date = date(year, month_idx, 1)
                key = (tx_date.isoformat(), tx_type, category, label, abs(amount))
                if key in existing:
                    skipped += 1; continue
                existing.add(key)
                session.add(Transaction(user_id=user_id, type=tx_type,
                    category=category, subcategory=label, amount=abs(amount),
                    note="ייבוא מאקסל", date=tx_date, source="excel_import"))
                imported += 1
    session.commit()
    return {"imported": imported, "skipped": skipped, "year": year}

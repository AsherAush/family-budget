"""Pure parsing helpers: amounts, dates, bank files, invoice text.
No DB, no HTTP: fully unit-testable."""
import csv, io, re
from datetime import date, datetime

DATE_KEYS = ["date", "תאריך", "תאריך ערך"]
DESC_KEYS = ["description", "תיאור", "פרטים", "שם בית העסק", "תנועה"]
AMOUNT_KEYS = ["amount", "סכום", "זכות/חובה", "סכום התנועה"]
DEBIT_KEYS = ["חובה", "debit"]
CREDIT_KEYS = ["זכות", "credit"]

def pick(row, keys):
    for k in keys:
        for col in row:
            if col and k in col.strip().lower():
                return row[col]
    return None

def parse_amount(v):
    if v is None: return None
    v = re.sub(r"[^\d.\-]", "", str(v).replace(",", ""))
    try: return float(v)
    except ValueError: return None

def parse_date(v):
    if isinstance(v, datetime): return v.date()
    if isinstance(v, date): return v
    for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%d.%m.%Y", "%d-%m-%Y"):
        try: return datetime.strptime(str(v).strip(), fmt).date()
        except ValueError: pass
    return None

def extract_text(filename: str, data: bytes) -> str:
    """PDF text layer, or OCR (heb+eng) for images, or plain decode."""
    name = filename.lower()
    try:
        if name.endswith(".pdf"):
            from pypdf import PdfReader
            return "\n".join((p.extract_text() or "") for p in PdfReader(io.BytesIO(data)).pages)
        if name.endswith((".png", ".jpg", ".jpeg", ".webp", ".bmp", ".tiff")):
            import pytesseract
            from PIL import Image
            img = Image.open(io.BytesIO(data))
            try: return pytesseract.image_to_string(img, lang="heb+eng")
            except Exception: return pytesseract.image_to_string(img)
        return data.decode("utf-8", errors="replace")
    except Exception:
        return ""

def bank_pdf_rows(data: bytes):
    """Israeli bank statement PDF: amount and balance are glued together,
    e.g. 'ויזה1082-147.034,033.72' = amount -147.03, balance 4,033.72.
    Every split is tried; the one where prev_balance + amount == balance wins."""
    text = extract_text("statement.pdf", data)
    money = r"-?(?:\d{1,3}(?:,\d{3})+|\d+)\.\d{2}"
    rows, prev_balance = [], None
    for line in text.splitlines():
        m = re.match(r"(\d{2}/\d{2}/\d{4})(\d{2}/\d{2}/\d{4})(.+)$", line.strip())
        if not m: continue
        rest, best = m.group(3), None
        for i in range(1, len(rest)):
            am = re.match(money, rest[i:])
            if not am: continue
            b_txt = rest[i + am.end():]
            if not re.fullmatch(money, b_txt or ""): continue
            amount, balance = parse_amount(am.group(0)), parse_amount(b_txt)
            if amount is None or balance is None: continue
            if prev_balance is not None and abs(prev_balance + amount - balance) < 0.01:
                best = (i, amount, balance); break
            if best is None and prev_balance is None:
                best = (i, amount, balance)
        if not best: continue
        i, amount, balance = best
        desc = re.sub(r"[\d/\-\s]+$", "", rest[:i]).strip()
        prev_balance = balance
        if amount:
            rows.append({"תאריך": m.group(1), "תיאור": desc, "סכום": amount})
    return rows

def rows_from_upload(filename: str, data: bytes):
    """Normalize any supported bank file to a list of dict rows."""
    if filename.lower().endswith(".pdf"):
        return bank_pdf_rows(data)
    if filename.lower().endswith((".xlsx", ".xlsm")):
        from openpyxl import load_workbook
        ws = load_workbook(io.BytesIO(data), read_only=True, data_only=True).active
        all_rows = [[("" if c is None else c) for c in row] for row in ws.iter_rows(values_only=True)]
        header_at = 0
        for i, row in enumerate(all_rows[:15]):
            joined = " ".join(str(c) for c in row)
            if "תאריך" in joined or "date" in joined.lower():
                header_at = i; break
        headers = [str(c).strip() for c in all_rows[header_at]]
        return [dict(zip(headers, row)) for row in all_rows[header_at + 1:]]
    return list(csv.DictReader(io.StringIO(data.decode("utf-8-sig", errors="replace"))))

def invoice_amount(text: str):
    for kw in ['סה"כ לתשלום', "סך הכל", 'סה"כ', "total", "לתשלום"]:
        m = re.search(re.escape(kw) + r"[^\d]{0,20}([\d,]+(?:\.\d{1,2})?)", text, re.I)
        if m:
            v = parse_amount(m.group(1))
            if v: return v
    nums = [parse_amount(n) for n in re.findall(r"[\d,]+\.\d{2}|[\d,]{2,}", text)]
    nums = [n for n in nums if n and 1 <= n <= 1000000]
    return max(nums) if nums else None

def invoice_date(text: str):
    for pat in (r"\d{4}-\d{2}-\d{2}", r"\d{1,2}/\d{1,2}/\d{4}", r"\d{1,2}\.\d{1,2}\.\d{4}"):
        m = re.search(pat, text)
        if m:
            d = parse_date(m.group(0))
            if d: return d
    return date.today()

def is_bank_statement(text: str) -> bool:
    return "תיאור התנועה" in text and "יתרה" in text

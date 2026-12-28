import csv, io, os, re, shutil
from datetime import date, datetime, timedelta
from pathlib import Path

from fastapi import Depends, FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import JWTError, jwt
import bcrypt
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import Column, Date, Float, ForeignKey, Integer, String, create_engine
from sqlalchemy.orm import Session, declarative_base, relationship, sessionmaker

from .categorize import STRUCTURE, categorize

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./budget.db")
SECRET = os.getenv("JWT_SECRET", "dev-only-change-me")
UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", "/app/uploads" if os.path.exists("/app") else "./uploads"))
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {})
SessionLocal = sessionmaker(bind=engine, autoflush=False)
Base = declarative_base()
oauth2 = OAuth2PasswordBearer(tokenUrl="/auth/login")

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    transactions = relationship("Transaction", back_populates="user")

class BalanceItem(Base):
    __tablename__ = "balance_items"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    kind = Column(String, nullable=False)  # asset | liability
    name = Column(String, nullable=False)
    amount = Column(Float, nullable=False)

class Transaction(Base):
    __tablename__ = "transactions"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    type = Column(String, nullable=False)          # income | expense | saving
    category = Column(String, nullable=False)
    subcategory = Column(String, default="")
    amount = Column(Float, nullable=False)          # always positive
    note = Column(String, default="")
    date = Column(Date, nullable=False, index=True)
    source = Column(String, default="manual")       # manual | bank_import | invoice
    user = relationship("User", back_populates="transactions")

Base.metadata.create_all(engine)
# tiny migration for existing DBs
from sqlalchemy import inspect, text as sql_text
_cols=[c["name"] for c in inspect(engine).get_columns("transactions")]
if "subcategory" not in _cols:
    with engine.begin() as _c:
        _c.execute(sql_text("ALTER TABLE transactions ADD COLUMN subcategory VARCHAR DEFAULT ''"))
app = FastAPI(title="Family Budget API")
app.add_middleware(CORSMiddleware, allow_origins=os.getenv("CORS_ORIGINS", "*").split(","),
                   allow_methods=["*"], allow_headers=["*"])

def db():
    s = SessionLocal()
    try: yield s
    finally: s.close()

def make_token(user_id: int):
    exp = datetime.utcnow() + timedelta(days=30)
    return jwt.encode({"sub": str(user_id), "exp": exp}, SECRET, algorithm="HS256")

def current_user(token: str = Depends(oauth2), s: Session = Depends(db)):
    try:
        uid = int(jwt.decode(token, SECRET, algorithms=["HS256"])["sub"])
    except (JWTError, KeyError, ValueError):
        raise HTTPException(401, "Invalid token")
    user = s.get(User, uid)
    if not user: raise HTTPException(401, "User not found")
    return user

class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)

class TxIn(BaseModel):
    type: str
    category: str
    subcategory: str = ""
    amount: float = Field(gt=0)
    note: str = ""
    date: date

def tx_out(t: Transaction):
    return {"id": t.id, "type": t.type, "category": t.category, "subcategory": t.subcategory or "", "amount": t.amount,
            "note": t.note, "date": t.date.isoformat(), "source": t.source}

@app.get("/health")
def health(): return {"ok": True}

@app.post("/auth/register")
def register(body: RegisterIn, s: Session = Depends(db)):
    if s.query(User).filter_by(email=body.email).first():
        raise HTTPException(400, "Email already registered")
    user = User(email=body.email, password_hash=bcrypt.hashpw(body.password.encode(), bcrypt.gensalt()).decode())
    s.add(user); s.commit(); s.refresh(user)
    return {"access_token": make_token(user.id), "token_type": "bearer"}

@app.post("/auth/login")
def login(form: OAuth2PasswordRequestForm = Depends(), s: Session = Depends(db)):
    user = s.query(User).filter_by(email=form.username).first()
    if not user or not bcrypt.checkpw(form.password.encode(), user.password_hash.encode()):
        raise HTTPException(401, "Wrong email or password")
    return {"access_token": make_token(user.id), "token_type": "bearer"}

@app.get("/structure")
def structure():
    return STRUCTURE

@app.get("/transactions")
def list_tx(month: str | None = None, user: User = Depends(current_user), s: Session = Depends(db)):
    q = s.query(Transaction).filter_by(user_id=user.id)
    rows = q.order_by(Transaction.date.desc()).all()
    if month: rows = [t for t in rows if t.date.isoformat().startswith(month)]
    return [tx_out(t) for t in rows]

@app.post("/transactions")
def create_tx(body: TxIn, user: User = Depends(current_user), s: Session = Depends(db)):
    if body.type not in ("income", "expense", "saving"):
        raise HTTPException(400, "Bad type")
    t = Transaction(user_id=user.id, **body.model_dump())
    s.add(t); s.commit(); s.refresh(t)
    return tx_out(t)

@app.delete("/transactions/{tx_id}")
def delete_tx(tx_id: int, user: User = Depends(current_user), s: Session = Depends(db)):
    t = s.query(Transaction).filter_by(id=tx_id, user_id=user.id).first()
    if not t: raise HTTPException(404, "Not found")
    s.delete(t); s.commit()
    return {"ok": True}

@app.get("/summary/{month}")
def summary(month: str, user: User = Depends(current_user), s: Session = Depends(db)):
    rows = [t for t in s.query(Transaction).filter_by(user_id=user.id).all()
            if t.date.isoformat().startswith(month)]
    total = lambda typ: sum(t.amount for t in rows if t.type == typ)
    by_cat = {}
    for t in rows:
        if t.type == "expense": by_cat[t.category] = by_cat.get(t.category, 0) + t.amount
    by_sub = {}
    for t in rows:
        key = (t.category, t.subcategory or "אחר")
        by_sub[key] = by_sub.get(key, 0) + t.amount
    inc, exp, sav = total("income"), total("expense"), total("saving")
    return {"income": inc, "expense": exp, "saving": sav, "balance": inc - exp - sav,
            "saving_rate": round(sav / inc * 100) if inc else 0,
            "by_category": sorted(by_cat.items(), key=lambda x: -x[1]),
            "by_subcategory": [[c, sub, v] for (c, sub), v in sorted(by_sub.items(), key=lambda x: -x[1])]}

DATE_KEYS = ["date", "תאריך", "תאריך ערך"]
DESC_KEYS = ["description", "תיאור", "פרטים", "שם בית העסק", "תנועה"]
AMOUNT_KEYS = ["amount", "סכום", "זכות/חובה", "סכום התנועה"]
DEBIT_KEYS = ["חובה", "debit"]; CREDIT_KEYS = ["זכות", "credit"]

def pick(row, keys):
    for k in keys:
        for col in row:
            if col and k in col.strip().lower(): return row[col]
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

def bank_pdf_rows(data: bytes):
    text = extract_invoice_text("statement.pdf", data)
    money = r"-?(?:\d{1,3}(?:,\d{3})+|\d+)\.\d{2}"
    rows, prev_balance = [], None
    for line in text.splitlines():
        m = re.match(r"(\d{2}/\d{2}/\d{4})(\d{2}/\d{2}/\d{4})(.+)$", line.strip())
        if not m:
            continue
        rest = m.group(3)
        # Amount and balance are glued together, e.g. "ויזה1082-147.034,033.72"
        # = amount -147.03, balance 4,033.72. Try every split and keep the
        # one where prev_balance + amount == balance.
        best = None
        for i in range(1, len(rest)):
            a_txt, b_txt = rest[i:], None
            am = re.match(money, a_txt)
            if not am:
                continue
            b_txt = a_txt[am.end():]
            if not re.fullmatch(money, b_txt or ""):
                continue
            amount, balance = parse_amount(am.group(0)), parse_amount(b_txt)
            if amount is None or balance is None:
                continue
            if prev_balance is not None and abs(prev_balance + amount - balance) < 0.01:
                best = (i, amount, balance); break
            if best is None and prev_balance is None:
                best = (i, amount, balance)
        if not best:
            continue
        i, amount, balance = best
        desc = re.sub(r"[\d/\-\s]+$", "", rest[:i]).strip()
        prev_balance = balance
        if amount:
            rows.append({"תאריך": m.group(1), "תיאור": desc, "סכום": amount})
    return rows

def rows_from_upload(filename: str, data: bytes):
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
        return [dict(zip(headers, row)) for row in all_rows[header_at+1:]]
    raw = data.decode("utf-8-sig", errors="replace")
    return list(csv.DictReader(io.StringIO(raw)))

@app.post("/import/bank-csv")
async def import_bank(file: UploadFile = File(...), user: User = Depends(current_user), s: Session = Depends(db)):
    created, skipped = 0, 0
    for row in rows_from_upload(file.filename or "", await file.read()):
        d = parse_date(pick(row, DATE_KEYS) or "")
        desc = pick(row, DESC_KEYS) or ""
        amount = parse_amount(pick(row, AMOUNT_KEYS))
        if amount is None:
            debit, credit = parse_amount(pick(row, DEBIT_KEYS)), parse_amount(pick(row, CREDIT_KEYS))
            amount = (credit or 0) - abs(debit or 0) if (debit or credit) else None
        if not d or not amount:
            skipped += 1; continue
        tx_type, category, subcategory = categorize(desc, amount)
        s.add(Transaction(user_id=user.id, type=tx_type, category=category, subcategory=subcategory,
                          amount=abs(amount), note=desc.strip(), date=d, source="bank_import"))
        created += 1
    s.commit()
    return {"created": created, "skipped": skipped}

def extract_invoice_text(filename: str, data: bytes) -> str:
    name = filename.lower()
    try:
        if name.endswith(".pdf"):
            from pypdf import PdfReader
            return "\n".join((page.extract_text() or "") for page in PdfReader(io.BytesIO(data)).pages)
        if name.endswith((".png", ".jpg", ".jpeg", ".webp", ".bmp", ".tiff")):
            import pytesseract
            from PIL import Image
            img = Image.open(io.BytesIO(data))
            try:
                return pytesseract.image_to_string(img, lang="heb+eng")
            except Exception:
                return pytesseract.image_to_string(img)
        return data.decode("utf-8", errors="replace")
    except Exception:
        return ""

def invoice_amount(text: str):
    # Prefer a number next to total keywords, else the largest money-like number.
    for kw in ["סה\"כ לתשלום", "סך הכל", "סה\"כ", "total", "לתשלום"]:
        m = re.search(re.escape(kw) + r"[^\d]{0,20}([\d,]+(?:\.\d{1,2})?)", text, re.I)
        if m:
            v = parse_amount(m.group(1))
            if v: return v
    nums = [parse_amount(n) for n in re.findall(r"[\d,]+\.\d{2}|[\d,]{2,}", text)]
    nums = [n for n in nums if n and 1 <= n <= 1000000]
    return max(nums) if nums else None

def invoice_date(text: str):
    for pat in [r"\d{4}-\d{2}-\d{2}", r"\d{1,2}/\d{1,2}/\d{4}", r"\d{1,2}\.\d{1,2}\.\d{4}"]:
        m = re.search(pat, text)
        if m:
            d = parse_date(m.group(0))
            if d: return d
    return date.today()

@app.post("/import/invoice")
async def import_invoice(file: UploadFile = File(...), user: User = Depends(current_user), s: Session = Depends(db)):
    data = await file.read()
    dest = UPLOAD_DIR / f"{user.id}-{datetime.utcnow():%Y%m%d%H%M%S}-{file.filename}"
    dest.write_bytes(data)
    text = extract_invoice_text(file.filename or "", data)
    if "תיאור התנועה" in text and "יתרה" in text:
        return {"saved_as": dest.name, "status": "wrong_box",
                "message": "זה דף פירוט בנק, לא חשבונית. העלה אותו לתיבה של הבנק למעלה, שם הוא יתפרק לתנועות."}
    amount = invoice_amount(text)
    tx_type, category, subcategory = categorize((file.filename or "") + " " + text, -(amount or 1))
    if tx_type == "income":
        tx_type, category, subcategory = "expense", "אחרות / חריגות", "אחר"
    if not amount:
        return {"saved_as": dest.name, "status": "needs_confirmation",
                "suggested_type": tx_type, "suggested_category": category,
                "message": "לא הצלחתי לקרוא סכום מהחשבונית. הוסף אותה ידנית למעלה."}
    t = Transaction(user_id=user.id, type=tx_type, category=category, subcategory=subcategory, amount=amount,
                    note=f"חשבונית: {file.filename}", date=invoice_date(text), source="invoice")
    s.add(t); s.commit(); s.refresh(t)
    return {"status": "created", "transaction": tx_out(t)}


class BalanceIn(BaseModel):
    kind: str
    name: str
    amount: float = Field(ge=0)

@app.get("/balance")
def get_balance(user: User = Depends(current_user), s: Session = Depends(db)):
    items = s.query(BalanceItem).filter_by(user_id=user.id).all()
    assets = [{"id": i.id, "name": i.name, "amount": i.amount} for i in items if i.kind == "asset"]
    liabilities = [{"id": i.id, "name": i.name, "amount": i.amount} for i in items if i.kind == "liability"]
    total_a = sum(i["amount"] for i in assets); total_l = sum(i["amount"] for i in liabilities)
    return {"assets": assets, "liabilities": liabilities,
            "total_assets": total_a, "total_liabilities": total_l, "net_worth": total_a - total_l}

@app.post("/balance")
def add_balance(body: BalanceIn, user: User = Depends(current_user), s: Session = Depends(db)):
    if body.kind not in ("asset", "liability"):
        raise HTTPException(400, "kind must be asset or liability")
    item = BalanceItem(user_id=user.id, **body.model_dump())
    s.add(item); s.commit(); s.refresh(item)
    return {"id": item.id, "kind": item.kind, "name": item.name, "amount": item.amount}

@app.delete("/balance/{item_id}")
def delete_balance(item_id: int, user: User = Depends(current_user), s: Session = Depends(db)):
    item = s.query(BalanceItem).filter_by(id=item_id, user_id=user.id).first()
    if not item: raise HTTPException(404, "Not found")
    s.delete(item); s.commit()
    return {"ok": True}

@app.get("/annual/{year}")
def annual(year: int, user: User = Depends(current_user), s: Session = Depends(db)):
    rows = [t for t in s.query(Transaction).filter_by(user_id=user.id).all() if t.date.year == year]
    months, cum_saving, cum_net = [], 0, 0
    for m in range(1, 13):
        mr = [t for t in rows if t.date.month == m]
        inc = sum(t.amount for t in mr if t.type == "income")
        exp = sum(t.amount for t in mr if t.type == "expense")
        sav = sum(t.amount for t in mr if t.type == "saving")
        cum_saving += sav; cum_net += inc - exp - sav
        months.append({"month": m, "income": inc, "expense": exp, "net": inc - exp,
                       "saving": sav, "cumulative_saving": cum_saving,
                       "saving_rate": round(sav / inc * 100) if inc else 0,
                       "cumulative_net": cum_net})
    by_cat = {}
    for t in rows:
        if t.type == "expense": by_cat[t.category] = by_cat.get(t.category, 0) + t.amount
    total_exp = sum(by_cat.values())
    return {"year": year, "months": months,
            "by_category": [[c, v, round(v / total_exp * 100, 1) if total_exp else 0]
                            for c, v in sorted(by_cat.items(), key=lambda x: -x[1])],
            "total_income": sum(m["income"] for m in months),
            "total_expense": total_exp,
            "total_saving": sum(m["saving"] for m in months)}

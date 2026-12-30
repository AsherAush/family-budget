"""Send one chosen month's data to the user's email, on demand.

Body: totals + expense category breakdown. Attachment: the month's
transactions as CSV (UTF-8 BOM so Excel opens Hebrew correctly).
"""
import csv
import io
import os

from ..domain.models import Transaction
from .mailer import send_email
from .reports import monthly_summary

MONTH_NAMES = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני",
               "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"]
TYPE_NAMES = {"income": "הכנסה", "expense": "הוצאה", "saving": "חיסכון"}


def _money(v):
    return f"{v:,.0f} ₪"


def month_label(month):
    year, mon = month.split("-")
    return f"{MONTH_NAMES[int(mon) - 1]} {year}"


def _csv_bytes(rows):
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["תאריך", "סוג", "קטגוריה", "תת־קטגוריה", "סכום", "הערה"])
    for t in rows:
        writer.writerow([t.date.isoformat(), TYPE_NAMES.get(t.type, t.type),
                         t.category, t.subcategory or "", t.amount, t.note or ""])
    return ("﻿" + buf.getvalue()).encode("utf-8")


def month_email_payload(session, owner_id, month):
    """(subject, body, attachment) for a month; caller sends it."""
    rows = sorted(
        (t for t in session.query(Transaction).filter_by(user_id=owner_id).all()
         if t.date.isoformat().startswith(month)),
        key=lambda t: (t.date, t.id))
    s = monthly_summary(rows)
    label = month_label(month)
    lines = [
        f"נתוני חודש {label} מהתקציב שלנו:",
        "",
        f"הכנסות: {_money(s['income'])}",
        f"הוצאות: {_money(s['expense'])}",
        f"חיסכון: {_money(s['saving'])}",
        f"נטו: {_money(s['balance'])}",
        f"תנועות: {len(rows)}",
    ]
    if s["by_category"]:
        lines += ["", "הוצאות לפי קטגוריה:"]
        lines += [f"- {cat}: {_money(val)}" for cat, val in s["by_category"]]
    base = os.getenv("APP_BASE_URL", "").rstrip("/")
    lines += ["", "מצורף קובץ CSV עם כל תנועות החודש."]
    if base:
        lines.append(base)
    return (f"נתוני חודש {label} — התקציב שלנו", "\n".join(lines),
            (f"family-budget-{month}.csv", _csv_bytes(rows), "csv"))


def send_month_email(session, user, owner_id, month):
    """month: 'YYYY-MM' (validated by caller). Returns True if sent."""
    subject, body, attachment = month_email_payload(session, owner_id, month)
    return send_email(user.email, subject, body, attachment)

"""Full user-data backup export/import.

Format v1: {version, exported_at, data:{transactions, budgets,
recurring, goals, balance_items, category_rules}}. Never includes
password hash or reset tokens. Import modes: replace (wipe current
user data, then restore) and merge (skip natural-key duplicates).
All validation happens before any mutation, so a bad file changes
nothing.
"""
from datetime import date, datetime, timezone

from ..domain.models import (BalanceItem, Budget, CategoryRule, Goal,
                             RecurringRule, Transaction)

BACKUP_VERSION = 1
TYPES = {"income", "expense", "saving"}
SECTIONS = ("transactions", "budgets", "recurring", "goals",
            "balance_items", "category_rules")


class BackupError(ValueError):
    pass


def _rows(session, model, user_id):
    return session.query(model).filter(model.user_id == user_id).all()


def export_backup(session, user_id):
    return {
        "version": BACKUP_VERSION,
        "exported_at": datetime.now(timezone.utc).isoformat(),
        "data": {
            "transactions": [{
                "type": t.type, "category": t.category,
                "subcategory": t.subcategory or "", "amount": t.amount,
                "note": t.note or "", "date": t.date.isoformat(),
                "source": t.source or "manual",
            } for t in _rows(session, Transaction, user_id)],
            "budgets": [{
                "category": b.category, "subcategory": b.subcategory or "",
                "monthly_limit": b.monthly_limit,
            } for b in _rows(session, Budget, user_id)],
            "recurring": [{
                "type": r.type, "category": r.category,
                "subcategory": r.subcategory or "", "amount": r.amount,
                "note": r.note or "", "day_of_month": r.day_of_month,
                "active": bool(r.active),
            } for r in _rows(session, RecurringRule, user_id)],
            "goals": [{
                "name": g.name, "target_amount": g.target_amount,
                "saved_amount": g.saved_amount or 0,
                "target_date": g.target_date.isoformat() if g.target_date else None,
            } for g in _rows(session, Goal, user_id)],
            "balance_items": [{
                "kind": i.kind, "name": i.name, "amount": i.amount,
            } for i in _rows(session, BalanceItem, user_id)],
            "category_rules": [{
                "pattern": r.pattern, "type": r.type, "category": r.category,
                "subcategory": r.subcategory or "",
            } for r in _rows(session, CategoryRule, user_id)],
        },
    }


def _num(value, field):
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise BackupError(f"{field} must be a number")
    return float(value)


def _str(value, field, required=True):
    if value is None and not required:
        return ""
    if not isinstance(value, str) or (required and not value.strip()):
        raise BackupError(f"{field} must be text")
    return value


def _date(value, field, required=True):
    if value is None and not required:
        return None
    try:
        return date.fromisoformat(value)
    except (TypeError, ValueError):
        raise BackupError(f"{field} must be YYYY-MM-DD")


def _day(value):
    if isinstance(value, bool) or not isinstance(value, int) or not 1 <= value <= 31:
        raise BackupError("day_of_month must be 1-31")
    return value


def _type(value):
    if value not in TYPES:
        raise BackupError("type must be income/expense/saving")
    return value


def _validate(payload):
    if not isinstance(payload, dict):
        raise BackupError("backup must be a JSON object")
    if payload.get("version") != BACKUP_VERSION:
        raise BackupError("unsupported backup version")
    data = payload.get("data")
    if not isinstance(data, dict):
        raise BackupError("backup data missing")
    out = {}
    for section in SECTIONS:
        rows = data.get(section, [])
        if not isinstance(rows, list) or not all(isinstance(r, dict) for r in rows):
            raise BackupError(f"{section} must be a list")
        out[section] = rows
    # Normalize/validate every row up front (atomic import).
    out["transactions"] = [{
        "type": _type(r.get("type")), "category": _str(r.get("category"), "category"),
        "subcategory": _str(r.get("subcategory", ""), "subcategory", False),
        "amount": _num(r.get("amount"), "amount"),
        "note": _str(r.get("note", ""), "note", False),
        "date": _date(r.get("date"), "date"),
        "source": _str(r.get("source", "manual"), "source", False) or "manual",
    } for r in out["transactions"]]
    out["budgets"] = [{
        "category": _str(r.get("category"), "category"),
        "subcategory": _str(r.get("subcategory", ""), "subcategory", False),
        "monthly_limit": _num(r.get("monthly_limit"), "monthly_limit"),
    } for r in out["budgets"]]
    out["recurring"] = [{
        "type": _type(r.get("type")), "category": _str(r.get("category"), "category"),
        "subcategory": _str(r.get("subcategory", ""), "subcategory", False),
        "amount": _num(r.get("amount"), "amount"),
        "note": _str(r.get("note", ""), "note", False),
        "day_of_month": _day(r.get("day_of_month", 1)),
        "active": 1 if r.get("active", True) else 0,
    } for r in out["recurring"]]
    out["goals"] = [{
        "name": _str(r.get("name"), "name"),
        "target_amount": _num(r.get("target_amount"), "target_amount"),
        "saved_amount": _num(r.get("saved_amount", 0), "saved_amount"),
        "target_date": _date(r.get("target_date"), "target_date", False),
    } for r in out["goals"]]
    for r in out["balance_items"]:
        if r.get("kind") not in ("asset", "liability"):
            raise BackupError("kind must be asset/liability")
    out["balance_items"] = [{
        "kind": r["kind"], "name": _str(r.get("name"), "name"),
        "amount": _num(r.get("amount"), "amount"),
    } for r in out["balance_items"]]
    out["category_rules"] = [{
        "pattern": _str(r.get("pattern"), "pattern"), "type": _type(r.get("type")),
        "category": _str(r.get("category"), "category"),
        "subcategory": _str(r.get("subcategory", ""), "subcategory", False),
    } for r in out["category_rules"]]
    return out


# Natural keys for merge dedupe. Budgets have no month in the schema
# (one monthly limit per category/subcategory), so that is the key.
KEYS = {
    "transactions": lambda r: (r["date"].isoformat(), r["amount"], r["type"],
                               r["category"], r["subcategory"], r["note"]),
    "budgets": lambda r: (r["category"], r["subcategory"]),
    "recurring": lambda r: (r["note"] or r["subcategory"] or r["category"],
                            r["amount"], r["day_of_month"]),
    "goals": lambda r: (r["name"],),
    "balance_items": lambda r: (r["name"], r["kind"]),
    "category_rules": lambda r: (r["pattern"],),
}
MODELS = {
    "transactions": Transaction, "budgets": Budget, "recurring": RecurringRule,
    "goals": Goal, "balance_items": BalanceItem, "category_rules": CategoryRule,
}


def _existing_keys(session, section, user_id):
    rows = export_backup(session, user_id)["data"][section]
    # Re-validate shape so dates become date objects like incoming rows.
    normalized = _validate({"version": BACKUP_VERSION,
                            "data": {section: rows}})[section]
    return {KEYS[section](r) for r in normalized}


def import_backup(session, user_id, payload, mode):
    if mode not in ("replace", "merge"):
        raise BackupError("mode must be replace or merge")
    data = _validate(payload)
    counts = {}
    try:
        if mode == "replace":
            for model in MODELS.values():
                session.query(model).filter(model.user_id == user_id).delete()
            session.flush()
        for section in SECTIONS:
            seen = set() if mode == "replace" else _existing_keys(session, section, user_id)
            imported = skipped = 0
            for row in data[section]:
                key = KEYS[section](row)
                if key in seen:
                    skipped += 1
                    continue
                seen.add(key)
                session.add(MODELS[section](user_id=user_id, **row))
                imported += 1
            counts[section] = {"imported": imported, "skipped": skipped}
        session.commit()
    except Exception:
        session.rollback()
        raise
    return {"mode": mode, "counts": counts}

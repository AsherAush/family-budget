"""Data-access layer. All SQLAlchemy queries live here; services and
routers never query directly (dependency inversion: they depend on these
small interfaces, easy to fake in tests)."""
from sqlalchemy.orm import Session
from ..domain.models import (BalanceItem, Budget, CategoryRule, Goal,
                             RecurringRule, Transaction, User)

class UserRepository:
    def __init__(self, session: Session): self.session = session
    def by_email(self, email: str): return self.session.query(User).filter_by(email=email.strip().lower()).first()
    def add(self, user: User) -> User:
        self.session.add(user); self.session.commit(); self.session.refresh(user); return user
    def count(self) -> int:
        return self.session.query(User).count()
    def list_all(self):
        return self.session.query(User).order_by(User.id).all()
    def get(self, user_id: int):
        return self.session.get(User, user_id)
    def delete(self, user: User) -> None:
        self.session.delete(user); self.session.commit()

class TransactionRepository:
    def __init__(self, session: Session): self.session = session
    def list_for_user(self, user_id: int):
        return (self.session.query(Transaction).filter_by(user_id=user_id)
                .order_by(Transaction.date.desc()).all())
    def add(self, tx: Transaction) -> Transaction:
        self.session.add(tx); self.session.commit(); self.session.refresh(tx); return tx
    def add_many(self, txs):
        self.session.add_all(txs); self.session.commit(); return len(txs)
    def get_owned(self, tx_id, user_id):
        return self.session.query(Transaction).filter_by(id=tx_id, user_id=user_id).first()
    def update_owned(self, tx_id, user_id, fields):
        tx = self.session.query(Transaction).filter_by(id=tx_id, user_id=user_id).first()
        if not tx: return None
        for k, v in fields.items(): setattr(tx, k, v)
        self.session.commit(); self.session.refresh(tx); return tx
    def exists(self, user_id, tx_date, amount, note):
        return (self.session.query(Transaction)
                .filter_by(user_id=user_id, date=tx_date, amount=amount, note=note)
                .first() is not None)
    def delete_by_source(self, user_id: int, source: str) -> int:
        rows = self.session.query(Transaction).filter_by(user_id=user_id, source=source).all()
        for r in rows: self.session.delete(r)
        self.session.commit(); return len(rows)
    def delete_all(self, user_id: int) -> int:
        rows = self.session.query(Transaction).filter_by(user_id=user_id).all()
        for r in rows: self.session.delete(r)
        self.session.commit(); return len(rows)
    def delete_owned(self, tx_id: int, user_id: int) -> bool:
        tx = self.session.query(Transaction).filter_by(id=tx_id, user_id=user_id).first()
        if not tx: return False
        self.session.delete(tx); self.session.commit(); return True

class BalanceRepository:
    def delete_all(self, user_id: int) -> int:
        rows = self.session.query(BalanceItem).filter_by(user_id=user_id).all()
        for r in rows: self.session.delete(r)
        self.session.commit(); return len(rows)
    def __init__(self, session: Session): self.session = session
    def list_for_user(self, user_id: int):
        return self.session.query(BalanceItem).filter_by(user_id=user_id).all()
    def add(self, item: BalanceItem) -> BalanceItem:
        self.session.add(item); self.session.commit(); self.session.refresh(item); return item
    def delete_owned(self, item_id: int, user_id: int) -> bool:
        item = self.session.query(BalanceItem).filter_by(id=item_id, user_id=user_id).first()
        if not item: return False
        self.session.delete(item); self.session.commit(); return True


class BudgetRepository:
    def __init__(self, session: Session): self.session = session
    def list_for_user(self, user_id: int):
        return self.session.query(Budget).filter_by(user_id=user_id).all()
    def upsert(self, user_id, category, subcategory, monthly_limit):
        row = (self.session.query(Budget)
               .filter_by(user_id=user_id, category=category, subcategory=subcategory).first())
        if row: row.monthly_limit = monthly_limit
        else:
            row = Budget(user_id=user_id, category=category, subcategory=subcategory,
                         monthly_limit=monthly_limit)
            self.session.add(row)
        self.session.commit(); self.session.refresh(row); return row
    def delete_owned(self, budget_id, user_id):
        row = self.session.query(Budget).filter_by(id=budget_id, user_id=user_id).first()
        if not row: return False
        self.session.delete(row); self.session.commit(); return True

class RecurringRepository:
    def __init__(self, session: Session): self.session = session
    def list_for_user(self, user_id: int):
        return self.session.query(RecurringRule).filter_by(user_id=user_id).all()
    def add(self, rule):
        self.session.add(rule); self.session.commit(); self.session.refresh(rule); return rule
    def delete_owned(self, rule_id, user_id):
        row = self.session.query(RecurringRule).filter_by(id=rule_id, user_id=user_id).first()
        if not row: return False
        self.session.delete(row); self.session.commit(); return True


class GoalRepository:
    def __init__(self, session: Session): self.session = session
    def list_for_user(self, user_id):
        return self.session.query(Goal).filter_by(user_id=user_id).all()
    def add(self, goal):
        self.session.add(goal); self.session.commit(); self.session.refresh(goal); return goal
    def update_owned(self, goal_id, user_id, fields):
        g = self.session.query(Goal).filter_by(id=goal_id, user_id=user_id).first()
        if not g: return None
        for k, v in fields.items(): setattr(g, k, v)
        self.session.commit(); self.session.refresh(g); return g
    def delete_owned(self, goal_id, user_id):
        g = self.session.query(Goal).filter_by(id=goal_id, user_id=user_id).first()
        if not g: return False
        self.session.delete(g); self.session.commit(); return True


class CategoryRuleRepository:
    def delete_all(self, user_id: int) -> int:
        rows = self.session.query(CategoryRule).filter_by(user_id=user_id).all()
        for r in rows: self.session.delete(r)
        self.session.commit(); return len(rows)
    """Learned per-user categorization rules (see services/category_rules)."""
    def __init__(self, session: Session): self.session = session
    def list_for_user(self, user_id: int):
        return (self.session.query(CategoryRule).filter_by(user_id=user_id)
                .order_by(CategoryRule.pattern).all())
    def upsert(self, user_id, pattern, tx_type, category, subcategory):
        """One rule per (user, pattern): re-learning overwrites the old one."""
        row = (self.session.query(CategoryRule)
               .filter_by(user_id=user_id, pattern=pattern).first())
        if row:
            row.type, row.category, row.subcategory = tx_type, category, subcategory
        else:
            row = CategoryRule(user_id=user_id, pattern=pattern, type=tx_type,
                               category=category, subcategory=subcategory)
            self.session.add(row)
        self.session.commit(); self.session.refresh(row); return row
    def delete_owned(self, rule_id, user_id):
        row = self.session.query(CategoryRule).filter_by(id=rule_id, user_id=user_id).first()
        if not row: return False
        self.session.delete(row); self.session.commit(); return True

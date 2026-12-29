"""Engine/session factory and tiny migration helper."""
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import declarative_base, sessionmaker
from .config import settings

_connect_args = {"check_same_thread": False} if settings.database_url.startswith("sqlite") else {}
engine = create_engine(settings.database_url, pool_pre_ping=True, pool_recycle=300, connect_args=_connect_args)
SessionLocal = sessionmaker(bind=engine, autoflush=False)
Base = declarative_base()

def get_db():
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()

def init_db():
    from ..domain import models  # noqa: F401  (register tables)
    Base.metadata.create_all(engine)
    # Tiny migrations for columns added after first release.
    wanted = {
        "transactions": {"subcategory": "VARCHAR DEFAULT ''"},
        "users": {"reset_token_hash": "VARCHAR", "reset_expires_at": "TIMESTAMP"},
    }
    insp = inspect(engine)
    for table, columns in wanted.items():
        existing = [c["name"] for c in insp.get_columns(table)]
        for name, ddl in columns.items():
            if name not in existing:
                with engine.begin() as conn:
                    conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {name} {ddl}"))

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
    cols = [c["name"] for c in inspect(engine).get_columns("transactions")]
    if "subcategory" not in cols:
        with engine.begin() as conn:
            conn.execute(text("ALTER TABLE transactions ADD COLUMN subcategory VARCHAR DEFAULT ''"))

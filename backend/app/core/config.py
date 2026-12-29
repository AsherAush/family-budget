"""Application settings (single source of truth, env-driven)."""
import os
from dataclasses import dataclass
from pathlib import Path

@dataclass(frozen=True)
class Settings:
    database_url: str = os.getenv("DATABASE_URL", "sqlite:///./budget.db")
    jwt_secret: str = os.getenv("JWT_SECRET", "dev-secret-change-me")
    jwt_expire_days: int = int(os.getenv("JWT_EXPIRE_DAYS", "30"))
    cors_origins: tuple = tuple(os.getenv("CORS_ORIGINS", "*").split(","))
    # Public OAuth client id for "Sign in with Google" (no secret needed
    # for the ID-token flow). Empty = Google login disabled.
    google_client_id: str = os.getenv("GOOGLE_CLIENT_ID", "").strip()
    # Approver account: new registrations stay pending until this
    # user approves them in Settings. Read at call time in
    # services/approval so tests/Render env changes apply live.
    admin_email: str = os.getenv("ADMIN_EMAIL", "").strip().lower()
    static_dir: Path = Path(os.getenv("STATIC_DIR", "/app/static"))
    upload_dir: Path = Path(os.getenv("UPLOAD_DIR", "/app/uploads" if os.path.exists("/app") else "./uploads"))

settings = Settings()
settings.upload_dir.mkdir(parents=True, exist_ok=True)

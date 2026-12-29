"""Serve the built React frontend from FastAPI (single-service cloud deploy).

Only active when the static directory exists (Dockerfile.render copies the
frontend build to /app/static). Local docker-compose keeps nginx in front
and no static dir exists in the backend image, so nothing changes there.
"""
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse

# Paths that must never fall back to index.html.
_API_PREFIXES = ("api/", "docs", "redoc", "openapi.json", "health")


def mount_static_site(app: FastAPI, static_dir: Path) -> bool:
    """Register SPA fallback routes if a frontend build is present."""
    index = static_dir / "index.html"
    if not index.is_file():
        return False
    root = static_dir.resolve()

    @app.get("/{full_path:path}", include_in_schema=False)
    def spa_fallback(full_path: str):
        if full_path.startswith(_API_PREFIXES):
            raise HTTPException(status_code=404, detail="Not found")
        candidate = (root / full_path).resolve()
        if candidate.is_file() and candidate.is_relative_to(root):
            return FileResponse(candidate)
        return FileResponse(index)

    return True

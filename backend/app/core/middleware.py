"""Security headers + simple in-memory rate limiting for auth endpoints."""
import time
from collections import defaultdict, deque
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse

class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "no-referrer")
        if not request.url.path.startswith("/assets/"):
            response.headers.setdefault("Cache-Control", "no-store")
        return response

class AuthRateLimitMiddleware(BaseHTTPMiddleware):
    """Max 20 auth attempts per IP per 5 minutes (login/register/forgot)."""
    def __init__(self, app, limit=20, window=300):
        super().__init__(app)
        self.limit, self.window = limit, window
        self.hits = defaultdict(deque)

    async def dispatch(self, request, call_next):
        if (request.url.path.startswith("/auth/") or request.url.path.startswith("/api/auth/")) and request.method == "POST":
            ip = request.client.host if request.client else "unknown"
            now = time.time()
            q = self.hits[ip]
            while q and q[0] < now - self.window:
                q.popleft()
            if len(q) >= self.limit:
                return JSONResponse({"detail": "Too many attempts, try again later"},
                                    status_code=429)
            q.append(now)
        return await call_next(request)

"""Authentication — Magic Link + JWT."""
import jwt
import secrets
import time
from datetime import datetime, timedelta, timezone
from fastapi import Depends, HTTPException, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from .config import settings
from .database import query_one, execute

security = HTTPBearer(auto_error=False)

# In-memory magic link store (production: use Redis)
_magic_links: dict[str, dict] = {}


def create_magic_token(email: str) -> str:
    """Generate a 6-digit code + token for magic link login."""
    token = secrets.token_urlsafe(32)
    code = f"{secrets.randbelow(1000000):06d}"
    _magic_links[token] = {
        "email": email,
        "code": code,
        "created_at": time.time(),
        "expires_at": time.time() + 600,  # 10 minutes
    }
    return token, code


def verify_magic_token(token: str, code: str) -> str | None:
    """Verify magic link token + code. Returns email if valid."""
    data = _magic_links.get(token)
    if not data:
        return None
    if time.time() > data["expires_at"]:
        _magic_links.pop(token, None)
        return None
    if data["code"] != code:
        return None
    email = data["email"]
    _magic_links.pop(token, None)
    return email


def create_jwt(tenant_id: int, email: str) -> str:
    """Create JWT token for authenticated tenant."""
    payload = {
        "tenant_id": tenant_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(minutes=settings.JWT_EXPIRE_MINUTES),
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)


def decode_jwt(token: str) -> dict | None:
    """Decode and validate JWT."""
    try:
        return jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None


async def get_current_tenant(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
    request: Request = None,
) -> dict:
    """Dependency: extract tenant from JWT or API key."""
    # Try JWT first
    if credentials:
        payload = decode_jwt(credentials.credentials)
        if payload:
            tenant = query_one(
                "SELECT id, nome_empresa, email_contacto, plano, activo FROM tenants WHERE id = %s AND activo = true",
                (payload["tenant_id"],),
            )
            if tenant:
                return tenant
            raise HTTPException(401, "Tenant not found or inactive")

    # Try API key in header
    api_key = request.headers.get("X-API-Key") if request else None
    if api_key:
        tenant = query_one(
            "SELECT id, nome_empresa, email_contacto, plano, activo FROM tenants WHERE api_key = %s AND activo = true",
            (api_key,),
        )
        if tenant:
            return tenant

    raise HTTPException(401, "Authentication required")

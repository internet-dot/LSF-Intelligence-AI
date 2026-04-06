"""Auth routes — magic link login."""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
from ..auth import create_magic_token, verify_magic_token, create_jwt
from ..database import query_one
from ..email_service import send_email

router = APIRouter(prefix="/auth", tags=["auth"])


class LoginRequest(BaseModel):
    email: EmailStr


class VerifyRequest(BaseModel):
    token: str
    code: str


class RegisterRequest(BaseModel):
    nome_empresa: str
    email: EmailStr
    telefone: str
    nif: str | None = None


@router.post("/login")
async def login(req: LoginRequest):
    """Send magic link code to email."""
    tenant = query_one(
        "SELECT id, nome_empresa, email_contacto FROM tenants WHERE email_contacto = %s AND activo = true",
        (req.email,),
    )
    if not tenant:
        raise HTTPException(404, "Email nao encontrado. Registe-se primeiro.")

    token, code = create_magic_token(req.email)
    send_email(req.email, "magic_link", {"code": code})

    return {"message": "Codigo enviado para o email", "token": token}


@router.post("/verify")
async def verify(req: VerifyRequest):
    """Verify magic link code and return JWT."""
    email = verify_magic_token(req.token, req.code)
    if not email:
        raise HTTPException(401, "Codigo invalido ou expirado")

    tenant = query_one(
        "SELECT id, nome_empresa, email_contacto, plano FROM tenants WHERE email_contacto = %s AND activo = true",
        (email,),
    )
    if not tenant:
        raise HTTPException(404, "Tenant nao encontrado")

    jwt_token = create_jwt(tenant["id"], email)

    return {
        "token": jwt_token,
        "tenant": {
            "id": tenant["id"],
            "nome_empresa": tenant["nome_empresa"],
            "plano": tenant["plano"],
        },
    }


@router.post("/register")
async def register(req: RegisterRequest):
    """Register new tenant with 14-day trial + 500 credits."""
    existing = query_one(
        "SELECT id FROM tenants WHERE email_contacto = %s", (req.email,)
    )
    if existing:
        raise HTTPException(409, "Email ja registado")

    result = query_one(
        "SELECT * FROM registar_tenant(%s, %s, %s, %s)",
        (req.nome_empresa, req.email, req.telefone, req.nif),
    )
    if not result:
        raise HTTPException(500, "Erro ao registar tenant")

    # Send welcome email
    from ..config import settings
    send_email(req.email, "welcome", {
        "nome": req.nome_empresa,
        "app_url": settings.APP_URL,
        "trial_dias": 14,
        "trial_ate": str(result["trial_ate"]),
    })

    # Auto-login
    jwt_token = create_jwt(result["tenant_id"], req.email)

    return {
        "message": "Conta criada com sucesso! 500 creditos gratis.",
        "token": jwt_token,
        "tenant_id": result["tenant_id"],
        "trial_ate": str(result["trial_ate"]),
    }

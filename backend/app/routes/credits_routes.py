"""Credit routes — balance, purchase, history."""
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
import stripe
from ..auth import get_current_tenant
from ..database import query_one, query_all, execute
from ..config import settings
from ..email_service import send_email

router = APIRouter(prefix="/credits", tags=["credits"])

stripe.api_key = settings.STRIPE_SECRET_KEY


@router.get("/balance")
async def get_balance(tenant: dict = Depends(get_current_tenant)):
    """Get current credit balance."""
    result = query_one("SELECT * FROM consultar_saldo(%s)", (tenant["id"],))
    if not result:
        raise HTTPException(404, "Saldo nao encontrado")
    return result


@router.get("/history")
async def get_history(
    limit: int = 50,
    offset: int = 0,
    tenant: dict = Depends(get_current_tenant),
):
    """Get credit transaction history."""
    rows = query_all(
        """SELECT id, tipo, creditos, saldo_apos, accao, descricao, created_at
           FROM credit_transactions WHERE tenant_id = %s
           ORDER BY created_at DESC LIMIT %s OFFSET %s""",
        (tenant["id"], limit, offset),
    )
    total = query_one(
        "SELECT COUNT(*) as total FROM credit_transactions WHERE tenant_id = %s",
        (tenant["id"],),
    )
    return {"items": rows, "total": total["total"] if total else 0}


@router.get("/packages")
async def get_packages():
    """List available credit packages."""
    return query_all(
        "SELECT id, nome, creditos, preco_eur, preco_por_credito, desconto_pct FROM credit_packages WHERE activo = true ORDER BY creditos"
    )


class PurchaseRequest(BaseModel):
    package_id: int


@router.post("/purchase")
async def purchase_credits(
    req: PurchaseRequest,
    tenant: dict = Depends(get_current_tenant),
):
    """Create Stripe Checkout session for credit purchase."""
    pkg = query_one(
        "SELECT * FROM credit_packages WHERE id = %s AND activo = true",
        (req.package_id,),
    )
    if not pkg:
        raise HTTPException(404, "Pacote nao encontrado")

    # Create Stripe checkout
    try:
        session = stripe.checkout.Session.create(
            payment_method_types=["card"],
            line_items=[{
                "price_data": {
                    "currency": "eur",
                    "unit_amount": int(float(pkg["preco_eur"]) * 100),
                    "product_data": {
                        "name": f"{pkg['nome']} — {pkg['creditos']} creditos",
                        "description": f"Pacote de {pkg['creditos']} creditos LSF Builder Pro",
                    },
                },
                "quantity": 1,
            }],
            mode="payment",
            success_url=f"{settings.APP_URL}/creditos?success=true&session_id={{CHECKOUT_SESSION_ID}}",
            cancel_url=f"{settings.APP_URL}/creditos?cancelled=true",
            metadata={
                "tenant_id": str(tenant["id"]),
                "package_id": str(req.package_id),
            },
        )
        return {"checkout_url": session.url, "session_id": session.id}
    except stripe.StripeError as e:
        raise HTTPException(400, f"Erro Stripe: {str(e)}")


@router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    """Handle Stripe webhook for completed payments."""
    payload = await request.body()
    sig = request.headers.get("stripe-signature")

    try:
        event = stripe.Webhook.construct_event(
            payload, sig, settings.STRIPE_WEBHOOK_SECRET
        )
    except (ValueError, stripe.SignatureVerificationError):
        raise HTTPException(400, "Invalid webhook signature")

    if event["type"] == "checkout.session.completed":
        session = event["data"]["object"]
        tenant_id = int(session["metadata"]["tenant_id"])
        package_id = int(session["metadata"]["package_id"])
        payment_id = session.get("payment_intent", "")

        result = query_one(
            "SELECT * FROM comprar_creditos(%s, %s, %s)",
            (tenant_id, package_id, payment_id),
        )

        if result and result["status"] == "OK":
            # Send confirmation email
            tenant = query_one(
                "SELECT nome_empresa, email_contacto FROM tenants WHERE id = %s",
                (tenant_id,),
            )
            pkg = query_one(
                "SELECT nome, preco_eur FROM credit_packages WHERE id = %s",
                (package_id,),
            )
            if tenant and pkg:
                send_email(tenant["email_contacto"], "purchase_confirmation", {
                    "creditos": result["creditos_adicionados"],
                    "pacote": pkg["nome"],
                    "valor": str(pkg["preco_eur"]),
                    "saldo_actual": result["saldo_novo"],
                })

            # Notify Flaviano via Telegram
            import httpx
            if settings.TELEGRAM_BOT_TOKEN:
                try:
                    httpx.post(
                        f"https://api.telegram.org/bot{settings.TELEGRAM_BOT_TOKEN}/sendMessage",
                        json={
                            "chat_id": settings.TELEGRAM_CHAT_ID,
                            "text": f"Compra: Tenant #{tenant_id} comprou {result['creditos_adicionados']} creditos. Saldo: {result['saldo_novo']}",
                        },
                    )
                except Exception:
                    pass

    return {"received": True}


@router.get("/actions")
async def get_actions():
    """List all credit actions and costs."""
    return query_all(
        "SELECT accao, nome_display, creditos, categoria FROM credit_actions WHERE activo = true ORDER BY categoria, creditos"
    )

"""Tenant routes — config, dashboard, leads, whatsapp."""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
import httpx
from ..auth import get_current_tenant
from ..database import query_one, query_all, execute
from ..config import settings

router = APIRouter(prefix="/tenant", tags=["tenant"])


# ── Dashboard KPIs ──────────────────────────────────────────
@router.get("/dashboard")
async def dashboard(tenant: dict = Depends(get_current_tenant)):
    """Get tenant dashboard KPIs."""
    tid = tenant["id"]
    kpis = query_one("""
        SELECT
            cb.saldo_actual,
            cb.total_consumido,
            cb.total_comprado,
            (SELECT COUNT(*) FROM leads WHERE tenant_id = %s) as total_leads,
            (SELECT COUNT(*) FROM leads WHERE tenant_id = %s AND data_entrada > NOW() - INTERVAL '7 days') as leads_7d,
            (SELECT COUNT(*) FROM leads WHERE tenant_id = %s AND data_entrada > NOW() - INTERVAL '30 days') as leads_30d,
            (SELECT COUNT(*) FROM orcamentos WHERE tenant_id = %s) as total_orcamentos,
            (SELECT COUNT(*) FROM plantas_geradas WHERE tenant_id = %s) as total_plantas,
            (SELECT COALESCE(AVG(conversation_score), 0) FROM agent_learnings WHERE tenant_id = %s AND created_at > NOW() - INTERVAL '30 days') as score_medio
        FROM credit_balances cb
        WHERE cb.tenant_id = %s
    """, (tid, tid, tid, tid, tid, tid, tid))

    # Credit usage last 7 days (for chart)
    usage_7d = query_all("""
        SELECT DATE(created_at) as dia, SUM(ABS(creditos)) as consumo
        FROM credit_transactions
        WHERE tenant_id = %s AND tipo = 'consumo' AND created_at > NOW() - INTERVAL '7 days'
        GROUP BY DATE(created_at) ORDER BY dia
    """, (tid,))

    return {"kpis": kpis, "usage_7d": usage_7d}


# ── Leads ────────────────────────────────────────────────────
@router.get("/leads")
async def list_leads(
    limit: int = 50,
    offset: int = 0,
    tenant: dict = Depends(get_current_tenant),
):
    """List tenant leads."""
    rows = query_all("""
        SELECT l.id, l.nome, l.telefone, l.email, l.tipologia, l.tamanho_desejado_m2,
               l.zona, l.fase_projeto, l.score, l.data_entrada,
               (SELECT COUNT(*) FROM projetos p WHERE p.lead_id = l.id AND p.tenant_id = %s) as num_projetos
        FROM leads l
        WHERE l.tenant_id = %s AND l.deleted_at IS NULL
        ORDER BY l.data_entrada DESC
        LIMIT %s OFFSET %s
    """, (tenant["id"], tenant["id"], limit, offset))

    total = query_one(
        "SELECT COUNT(*) as total FROM leads WHERE tenant_id = %s AND deleted_at IS NULL",
        (tenant["id"],),
    )
    return {"items": rows, "total": total["total"] if total else 0}


@router.get("/leads/{lead_id}")
async def get_lead(lead_id: int, tenant: dict = Depends(get_current_tenant)):
    """Get lead detail with projects and history."""
    lead = query_one(
        "SELECT * FROM leads WHERE id = %s AND tenant_id = %s",
        (lead_id, tenant["id"]),
    )
    if not lead:
        raise HTTPException(404, "Lead nao encontrado")

    projetos = query_all(
        "SELECT * FROM projetos WHERE lead_id = %s AND tenant_id = %s ORDER BY id DESC",
        (lead_id, tenant["id"]),
    )
    creditos = query_all(
        "SELECT accao, creditos, created_at FROM credit_transactions WHERE tenant_id = %s AND lead_id = %s ORDER BY created_at DESC",
        (tenant["id"], lead_id),
    )
    return {"lead": lead, "projetos": projetos, "creditos_gastos": creditos}


# ── Configuracao do Tenant ───────────────────────────────────
class TenantConfigUpdate(BaseModel):
    persona_nome: str | None = None
    persona_tom: str | None = None
    saudacao: str | None = None
    logo_url: str | None = None
    cor_primaria: str | None = None
    telegram_chat_id: str | None = None


@router.get("/config")
async def get_config(tenant: dict = Depends(get_current_tenant)):
    """Get tenant configuration."""
    return query_one(
        """SELECT nome_empresa, email_contacto, telefone, nif, website,
                  persona_nome, persona_tom, saudacao, logo_url, cor_primaria,
                  whatsapp_status, whatsapp_number, telegram_chat_id,
                  plano, trial_ate, activo, created_at
           FROM tenants WHERE id = %s""",
        (tenant["id"],),
    )


@router.patch("/config")
async def update_config(
    req: TenantConfigUpdate,
    tenant: dict = Depends(get_current_tenant),
):
    """Update tenant configuration (persona, branding)."""
    updates = {k: v for k, v in req.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(400, "Nenhum campo para actualizar")

    set_clause = ", ".join(f"{k} = %s" for k in updates.keys())
    values = list(updates.values()) + [tenant["id"]]
    execute(
        f"UPDATE tenants SET {set_clause}, updated_at = NOW() WHERE id = %s",
        tuple(values),
    )
    return {"message": "Configuracao actualizada", "updated": list(updates.keys())}


# ── WhatsApp (Evolution API) ─────────────────────────────────
@router.post("/whatsapp/setup")
async def setup_whatsapp(tenant: dict = Depends(get_current_tenant)):
    """Create Evolution API instance and return QR code."""
    instance_name = f"tenant_{tenant['id']}"

    async with httpx.AsyncClient(timeout=30.0) as client:
        headers = {"apikey": settings.EVOLUTION_GLOBAL_KEY, "Content-Type": "application/json"}

        # Delete existing instance if any (handles "already in use" error)
        del_resp = await client.delete(
            f"{settings.EVOLUTION_API_URL}/instance/delete/{instance_name}",
            headers=headers,
        )
        if del_resp.status_code in (401, 403):
            raise HTTPException(500, f"Evolution API auth failed (key issue). Delete status: {del_resp.status_code}")

        # Create instance
        resp = await client.post(
            f"{settings.EVOLUTION_API_URL}/instance/create",
            headers=headers,
            json={
                "instanceName": instance_name,
                "qrcode": True,
                "integration": "WHATSAPP-BAILEYS",
            },
        )
        if resp.status_code not in (200, 201):
            raise HTTPException(400, f"Erro Evolution API: {resp.text}")

        instance_data = resp.json()

        # Configure webhook
        await client.put(
            f"{settings.EVOLUTION_API_URL}/webhook/set/{instance_name}",
            headers={"apikey": settings.EVOLUTION_GLOBAL_KEY},
            json={
                "url": f"{settings.N8N_URL}/webhook/tenant-router?tenant_id={tenant['id']}",
                "webhook_by_events": True,
                "events": ["messages.upsert", "connection.update"],
            },
        )

    # Update tenant status
    execute(
        "UPDATE tenants SET whatsapp_instance_id = %s, whatsapp_status = 'waiting_qr', updated_at = NOW() WHERE id = %s",
        (instance_name, tenant["id"]),
    )

    return {
        "status": "waiting_qr",
        "qr_code": instance_data.get("qrcode", {}).get("base64"),
        "instance_name": instance_name,
        "instructions": "Abra o WhatsApp > Menu > Dispositivos ligados > Ligar dispositivo > Leia o codigo",
    }


@router.get("/whatsapp/status")
async def whatsapp_status(tenant: dict = Depends(get_current_tenant)):
    """Check WhatsApp connection status."""
    t = query_one(
        "SELECT whatsapp_instance_id, whatsapp_status, whatsapp_number FROM tenants WHERE id = %s",
        (tenant["id"],),
    )
    if not t or not t.get("whatsapp_instance_id"):
        return {"status": "not_connected"}

    # Check live status from Evolution API
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(
                f"{settings.EVOLUTION_API_URL}/instance/connectionState/{t['whatsapp_instance_id']}",
                headers={"apikey": settings.EVOLUTION_GLOBAL_KEY},
            )
            if resp.status_code == 200:
                data = resp.json()
                state = data.get("instance", {}).get("state") or data.get("state", "unknown")
                if state == "open" and t["whatsapp_status"] != "connected":
                    execute(
                        "UPDATE tenants SET whatsapp_status = 'connected', updated_at = NOW() WHERE id = %s",
                        (tenant["id"],),
                    )
                status = "connected" if state == "open" else state
                return {"status": status, "number": t.get("whatsapp_number")}
    except Exception:
        pass

    return {"status": t["whatsapp_status"], "number": t.get("whatsapp_number")}


@router.post("/whatsapp/disconnect")
async def disconnect_whatsapp(tenant: dict = Depends(get_current_tenant)):
    """Disconnect WhatsApp instance."""
    t = query_one(
        "SELECT whatsapp_instance_id FROM tenants WHERE id = %s", (tenant["id"],)
    )
    if not t or not t.get("whatsapp_instance_id"):
        raise HTTPException(400, "WhatsApp nao esta ligado")

    try:
        async with httpx.AsyncClient() as client:
            await client.delete(
                f"{settings.EVOLUTION_API_URL}/instance/logout/{t['whatsapp_instance_id']}",
                headers={"apikey": settings.EVOLUTION_GLOBAL_KEY},
            )
    except Exception:
        pass

    execute(
        "UPDATE tenants SET whatsapp_status = 'disconnected', updated_at = NOW() WHERE id = %s",
        (tenant["id"],),
    )
    return {"message": "WhatsApp desligado"}


# ── GDPR ─────────────────────────────────────────────────────
@router.get("/export")
async def export_data(tenant: dict = Depends(get_current_tenant)):
    """GDPR Art. 15 — Export all tenant data."""
    result = query_one("SELECT gdpr_export_tenant(%s) as data", (tenant["id"],))
    return result["data"] if result else {}


@router.delete("/account")
async def delete_account(tenant: dict = Depends(get_current_tenant)):
    """GDPR Art. 17 — Request account deletion."""
    result = query_one("SELECT gdpr_delete_tenant(%s) as result", (tenant["id"],))
    return {"message": result["result"] if result else "Error"}

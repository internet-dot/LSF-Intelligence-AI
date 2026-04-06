"""Health & admin routes."""
from fastapi import APIRouter
from ..database import query_one

router = APIRouter(tags=["health"])


@router.get("/health")
async def health():
    """Health check endpoint."""
    try:
        result = query_one("SELECT 1 as ok")
        db_ok = result is not None
    except Exception:
        db_ok = False

    return {
        "status": "ok" if db_ok else "degraded",
        "database": "connected" if db_ok else "disconnected",
        "service": "lsf-saas-api",
        "version": "1.0.0",
    }


@router.get("/stats")
async def stats():
    """Public stats for landing page."""
    result = query_one("""
        SELECT
            (SELECT COUNT(*) FROM tenants WHERE activo = true) as construtores_activos,
            (SELECT COUNT(*) FROM leads) as leads_totais,
            (SELECT COUNT(*) FROM orcamentos) as orcamentos_totais,
            (SELECT COUNT(*) FROM plantas_geradas) as plantas_totais
    """)
    return result or {}

#!/bin/bash
# ============================================================
# Setup DNS Subdomains — Hostinger API
# Cria registos A para app. e api. apontando para o VPS
# ============================================================
# Pré-requisito: Hostinger MCP ou API token
# VPS IP: 76.13.15.128
# ============================================================

VPS_IP="76.13.15.128"
DOMAIN="lsfbuilderpro.com"

echo "=== DNS Setup para $DOMAIN ==="
echo ""
echo "Registos DNS necessarios (criar via Hostinger Dashboard ou API):"
echo ""
echo "  Tipo  | Nome        | Valor         | TTL"
echo "  ------|-------------|---------------|-----"
echo "  A     | @           | $VPS_IP       | 3600"
echo "  A     | app         | $VPS_IP       | 3600"
echo "  A     | api         | $VPS_IP       | 3600"
echo "  A     | evo         | $VPS_IP       | 3600  (JA EXISTE)"
echo "  A     | n8n         | $VPS_IP       | 3600  (JA EXISTE)"
echo ""
echo "Apos criar os registos, verificar com:"
echo "  dig app.$DOMAIN"
echo "  dig api.$DOMAIN"
echo ""
echo "SSL sera automatico via Let's Encrypt (EasyPanel/Traefik)"

"""Add SEO fields to artigos table via ALTER TABLE."""
import json
import sys
import io
from urllib.request import Request, urlopen

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

API = "https://casas-lsf-backend.dy3pb5.easypanel.host"

# Test the API is reachable and check if fields already exist
print("Testando API...")
resp = urlopen(f"{API}/api/artigos/?pagina=1&por_pagina=1")
data = json.loads(resp.read().decode())
if data["artigos"]:
    artigo = data["artigos"][0]
    print(f"Artigo de teste: {artigo['slug']}")
    # Check if new fields exist by fetching full article
    resp2 = urlopen(f"{API}/api/artigos/{artigo['slug']}")
    full = json.loads(resp2.read().decode())
    if "faq_json" in full:
        print("Campos SEO ja existem no schema de resposta!")
    else:
        print("Campos SEO ainda nao existem - deploy do backend necessario primeiro.")

print("\nNOTA: Os novos campos serao criados automaticamente quando o backend")
print("for redeployado com os models.py atualizados, POREM o SQLAlchemy")
print("create_all() NAO adiciona colunas a tabelas existentes.")
print("\nPara adicionar as colunas manualmente, execute o seguinte SQL")
print("no PostgreSQL do EasyPanel:\n")

sql = """
ALTER TABLE artigos ADD COLUMN IF NOT EXISTS faq_json JSONB;
ALTER TABLE artigos ADD COLUMN IF NOT EXISTS search_intent VARCHAR(20);
ALTER TABLE artigos ADD COLUMN IF NOT EXISTS internal_links_json JSONB;
ALTER TABLE artigos ADD COLUMN IF NOT EXISTS pillar_slug VARCHAR(255);
ALTER TABLE artigos ADD COLUMN IF NOT EXISTS read_time_minutes INTEGER;
ALTER TABLE artigos ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;
"""
print(sql)

print("Pode executar este SQL via:")
print("  1. EasyPanel > PostgreSQL > Terminal/Console")
print("  2. psql -h <host> -U postgres -d postgres -c '<sql>'")
print("  3. Ou via o endpoint abaixo (se existir)")

# Try to execute via a dedicated migration endpoint if available
# For now, we'll create a temporary endpoint approach
print("\nAlternativa: Criar endpoint temporario no backend para migrar.")
print("Adicionando endpoint /api/migrate-seo ao backend...")

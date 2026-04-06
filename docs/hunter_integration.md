# Integração Hunter: Scraper → MCP → Agente

## Arquitetura

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Idealista     │───▶│   PostgreSQL    │───▶│   MCP Tool      │
│   (Firecrawl)   │    │   terrenos      │    │   consultar_    │
│   Scraper       │    │                 │    │   terrenos      │
└─────────────────┘    └─────────────────┘    └────────┬────────┘
                                                       │
                                                       ▼
                                              ┌─────────────────┐
                                              │   Agente IA     │
                                              │   Felipe        │
                                              └─────────────────┘
```

## Fluxo

1. **Scraper Hunter** (já existe) → captura terrenos do Idealista
2. **PostgreSQL** → armazena terrenos com status_aprovacao
3. **MCP Tool** → agente chama quando cliente pergunta sobre terrenos
4. **Resposta** → agente responde com dados reais

## MCP Tool: consultar_terrenos_hunter

```json
{
  "name": "consultar_terrenos_hunter",
  "description": "Busca terrenos disponíveis do banco de dados",
  "parameters": {
    "type": "object",
    "properties": {
      "regiao": {
        "type": "string",
        "description": "Região para buscar (ex: Braga, Porto)"
      },
      "max_preco": {
        "type": "number",
        "description": "Preço máximo em euros"
      }
    },
    "required": ["regiao"]
  }
}
```

## SQL no n8n

```sql
SELECT id, localizacao, preco, area_m2, link_idealista
FROM terrenos
WHERE LOWER(localizacao) LIKE LOWER('%' || $1 || '%')
  AND ($2::numeric IS NULL OR preco <= $2)
  AND status_aprovacao = 'aprovado'
ORDER BY preco ASC
LIMIT 5;
```

## Exemplo de Resposta do Agente

```
Ótima escolha, Braga! 🏡

Encontrei 3 terrenos disponíveis:

1️⃣ Gualtar - 450m² por €75.000
2️⃣ Maximinos - 520m² por €85.000
3️⃣ São Victor - 380m² por €68.000

Quer que envie os links?
```

## Schema da Tabela terrenos

```sql
CREATE TABLE IF NOT EXISTS terrenos (
    id SERIAL PRIMARY KEY,
    localizacao TEXT NOT NULL,
    preco NUMERIC,
    area_m2 NUMERIC,
    link_idealista TEXT,
    tipo VARCHAR(20) DEFAULT 'urbano',
    status_aprovacao VARCHAR(20) DEFAULT 'pendente',
    captured_at TIMESTAMP DEFAULT NOW()
);
```

---
name: Firecrawl Hunter (Portugal)
description: Specialized skill for finding and comparing construction material prices in Portugal using Firecrawl.
---

# 🛒 Firecrawl - Hunter de Preços de Materiais Construção Portugal

**Skill para busca inteligente de preços de materiais de construção em Portugal**

**Versão:** 1.0  
**Data:** 2026-02-12  
**Objetivo:** Encontrar melhores preços para compra de materiais

---

## 📋 Descrição

Este skill permite ao Antigravity buscar automaticamente **preços atualizados** de materiais de construção em lojas portuguesas através do Firecrawl Agent.

**Foco:**

- ✅ **Preços em tempo real** (web scraping)
- ✅ **Comparação multi-loja** (Leroy Merlin, AKI, Bricomarché, Maxmat)
- ✅ **Promoções e descontos**
- ✅ **Stock disponível**
- ✅ **Preços regionais** (Lisboa, Porto, etc)

---

## 🎯 Quando Usar Este Skill

### ✅ **USA quando:**

- 💰 Cliente **aceitou orçamento** e vai comprar materiais
- 🔄 **Atualizar tabela** de preços PostgreSQL (trimestral)
- 📊 Cliente pede **"preço atualizado"** de material específico
- 🛒 Vai fazer **compra grande** (economizar €€€)
- 📍 Precisa preço **regional** específico (obra em Porto vs Lisboa)

### ❌ **NÃO uses para:**

- ❌ Orçamentos rápidos (usa tabela PostgreSQL)
- ❌ Cálculos automáticos (muito lento)
- ❌ Cada consulta de cliente (custo Firecrawl)

---

## 💾 Integração com Base de Dados

### Tabela: `precos_materiais_atualizados`

```sql
CREATE TABLE "public"."precos_materiais_atualizados" (
  "id" SERIAL PRIMARY KEY,

  -- Identificação do Material
  "nome_material" VARCHAR(255) NOT NULL,
  "categoria" VARCHAR(100),
  "codigo_produto" VARCHAR(100),
  "especificacoes" TEXT,

  -- Loja
  "loja" VARCHAR(100) NOT NULL,
  "regiao" VARCHAR(100),

  -- Preços
  "preco_unidade" NUMERIC(10,2) NOT NULL,
  "unidade" VARCHAR(20) NOT NULL,
  "preco_anterior" NUMERIC(10,2),
  "desconto_percentual" NUMERIC(5,2),
  "em_promocao" BOOLEAN DEFAULT false,

  -- Disponibilidade
  "stock_disponivel" BOOLEAN,
  "stock_quantidade" INTEGER,
  "prazo_entrega_dias" INTEGER,

  -- Links
  "url_produto" TEXT,
  "imagem_url" TEXT,

  -- Firecrawl
  "firecrawl_data" JSONB DEFAULT '{}',
  "firecrawl_confidence" NUMERIC(3,2),

  -- Controle
  "data_scraping" TIMESTAMP DEFAULT NOW(),
  "valido_ate" TIMESTAMP,
  "created_at" TIMESTAMP DEFAULT NOW(),

  CONSTRAINT "unique_loja_produto" UNIQUE ("loja", "codigo_produto", "data_scraping")
);

CREATE INDEX "idx_precos_material" ON "precos_materiais_atualizados" ("nome_material");
CREATE INDEX "idx_precos_loja" ON "precos_materiais_atualizados" ("loja");
CREATE INDEX "idx_precos_regiao" ON "precos_materiais_atualizados" ("regiao");
CREATE INDEX "idx_precos_data" ON "precos_materiais_atualizados" ("data_scraping" DESC);
CREATE INDEX "idx_precos_promocao" ON "precos_materiais_atualizados" ("em_promocao") WHERE "em_promocao" = true;
```

---

## 🏪 Lojas Suportadas (Portugal)

### Principais:

1. **Leroy Merlin Portugal**
   - URL: https://www.leroymerlin.pt
2. **AKI Portugal**
   - URL: https://www.aki.pt
3. **Bricomarché**
   - URL: https://www.bricomarche.pt
4. **Maxmat**
   - URL: https://www.maxmat.pt
5. **BigMat**
   - URL: https://www.bigmat.pt

---

## 📝 Comandos Prontos (Copy-Paste)

### Comando 1: Buscar Preço Material Específico

```bash
firecrawl agent "Procura preços de PLACA OSB 15mm (2440x1220mm) em Portugal.

LOJAS A PESQUISAR:
- Leroy Merlin Portugal (leroymerlin.pt)
- AKI Portugal (aki.pt)
- Bricomarché (bricomarche.pt)

DADOS A EXTRAIR (JSON):
Para cada loja encontrada:
- nome_material: 'OSB 15mm 2440x1220mm'
- categoria: 'Revestimento'
- loja: nome da loja
- preco_unidade: preço em euros (número)
- unidade: 'un' ou 'm2'
- em_promocao: true/false
- desconto_percentual: % desconto (se houver)
- stock_disponivel: true/false
- url_produto: link completo
- imagem_url: URL imagem produto

IMPORTANTE:
- Converter preço para NÚMERO (sem €, sem vírgulas)
- Se preço por m², indicar unidade='m2'
- Se stock indisponível, marcar stock_disponivel=false

Retorna apenas produtos que correspondem exatamente." \
  --model spark-1-pro \
  --schema '{
    "produtos": [{
      "nome_material": "string",
      "categoria": "string",
      "loja": "string",
      "preco_unidade": 0,
      "unidade": "string",
      "em_promocao": false,
      "desconto_percentual": 0,
      "stock_disponivel": true,
      "url_produto": "string",
      "imagem_url": "string"
    }]
  }' \
  --max-credits 150 \
  --wait \
  --json \
  --pretty
```

---

## 📊 SQL para Inserir/Comparar

### Inserir preços encontrados:

```sql
INSERT INTO precos_materiais_atualizados (
  nome_material,
  categoria,
  codigo_produto,
  loja,
  regiao,
  preco_unidade,
  unidade,
  em_promocao,
  desconto_percentual,
  stock_disponivel,
  url_produto,
  imagem_url,
  firecrawl_data,
  valido_ate
) VALUES (
  $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13,
  NOW() + INTERVAL '7 days'
)
ON CONFLICT (loja, codigo_produto, data_scraping)
DO UPDATE SET
  preco_unidade = EXCLUDED.preco_unidade,
  em_promocao = EXCLUDED.em_promocao,
  stock_disponivel = EXCLUDED.stock_disponivel
RETURNING id;
```

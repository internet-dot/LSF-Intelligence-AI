# SAASLSF.md — Plano de Implementação Completo

## Felipe AI SaaS: Sistema de Créditos Pré-Pagos para Construtores LSF

**Versão:** 2.0 | **Data:** 2026-04-06 | **Autor:** Flaviano Gesso
**Estado actual:** ~80% implementado — BD, Backend, Portal, RLS, GDPR, Templates prontos
**Domínio SaaS:** lsfbuilderpro.com (B2B — construtores)
**Domínio B2C:** casaslsf.com (consumidor final — quem quer casa)

### Estratégia de Domínios
| Domínio | Público | Função |
|---------|---------|--------|
| **lsfbuilderpro.com** | Construtores LSF | Landing page SaaS, registo, portal self-service |
| **app.lsfbuilderpro.com** | Construtores LSF | Dashboard, créditos, configuração, leads |
| **api.lsfbuilderpro.com** | Integrações | API REST para CRMs e ferramentas externas |
| **evo.lsfbuilderpro.com** | Sistema interno | Evolution API (WhatsApp) — JÁ ACTIVO |
| **n8n.lsfbuilderpro.com** | Sistema interno | Painel N8N — JÁ ACTIVO |
| **casaslsf.com** | Particulares | Site B2C, campanhas, análise de planta |

---

## ÍNDICE

1. [Visão Geral da Arquitectura](#1-visão-geral-da-arquitectura)
2. [FASE 1: Base de Dados Multi-Tenant (Semana 1-2)](#2-fase-1-base-de-dados-multi-tenant)
3. [FASE 2: Motor de Créditos (Semana 2-3)](#3-fase-2-motor-de-créditos)
4. [FASE 3: Adaptação dos Workflows N8N (Semana 3-5)](#4-fase-3-adaptação-dos-workflows-n8n)
5. [FASE 4: Marca Branca (Semana 5-6)](#5-fase-4-marca-branca)
6. [FASE 5: Portal Self-Service + Stripe (Semana 6-8)](#6-fase-5-portal-self-service--stripe)
7. [FASE 6: Onboarding + Trial (Semana 8-9)](#7-fase-6-onboarding--trial)
8. [FASE 7: Monitorização + Analytics (Semana 9-10)](#8-fase-7-monitorização--analytics)
9. [Tabela de Créditos por Acção](#9-tabela-de-créditos-por-acção)
10. [Riscos e Contingências](#10-riscos-e-contingências)
11. [Checklist de Deploy](#11-checklist-de-deploy)

---

## 1. VISÃO GERAL DA ARQUITECTURA

### Estado Actual (Single-Tenant)
```
Lead WhatsApp → Evolution API → N8N Qualificador (GcLmgtWBpqtApjR7)
                                    ↓
                              PostgreSQL (sem tenant_id)
                                    ↓
                         Todas as ferramentas (13 tools)
                                    ↓
                         Resposta ao lead (OBRASNET)
```

### Estado Futuro (Multi-Tenant SaaS)
```
Lead WhatsApp → Evolution API (instância por tenant)
                        ↓
                  Router Tenant (novo workflow)
                        ↓
                  Verificar Créditos (credit_balances)
                        ↓ (tem créditos)
                  N8N Qualificador (com tenant_id injectado)
                        ↓
                  PostgreSQL (TODAS as queries com WHERE tenant_id = X)
                        ↓
                  Debitar Créditos (credit_transactions)
                        ↓
                  Resposta ao lead (marca do construtor)
```

### Princípio Fundamental
**O tenant_id = 1 é SEMPRE a OBRASNET.** Toda a migração mantém o sistema actual a funcionar. Nenhum dado existente é perdido. O sistema single-tenant actual torna-se o primeiro tenant do SaaS.

---

## 2. FASE 1: BASE DE DADOS MULTI-TENANT

**Duração:** Semana 1-2
**Risco:** MÉDIO (migração de BD em produção)
**Regra:** NUNCA alterar tabelas sem backup + version_label

### 2.1 Novas Tabelas

```sql
-- ============================================================
-- TABELA: tenants (registo do construtor)
-- ============================================================
CREATE TABLE tenants (
    id SERIAL PRIMARY KEY,
    nome_empresa VARCHAR(255) NOT NULL,
    nif VARCHAR(20),
    email_contacto VARCHAR(255) NOT NULL,
    telefone VARCHAR(20),
    website VARCHAR(255),
    -- Configuração do agente
    api_key VARCHAR(64) NOT NULL UNIQUE DEFAULT md5(random()::text || now()::text),
    whatsapp_instance_id VARCHAR(100),      -- Evolution API instance
    whatsapp_number VARCHAR(20),
    telegram_chat_id VARCHAR(50),
    -- Marca branca
    persona_nome VARCHAR(100) DEFAULT 'Felipe',
    persona_tom TEXT DEFAULT 'profissional, simpático, conhecedor de LSF',
    saudacao TEXT DEFAULT 'Olá! Sou o Felipe, assistente especializado em construção LSF.',
    logo_url VARCHAR(500),
    cor_primaria VARCHAR(7) DEFAULT '#2E75B6',
    -- Estado
    plano VARCHAR(20) DEFAULT 'starter',     -- starter/growth/professional/enterprise
    activo BOOLEAN DEFAULT true,
    trial_ate DATE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Inserir OBRASNET como tenant_id = 1 (dados existentes)
INSERT INTO tenants (id, nome_empresa, email_contacto, telefone, whatsapp_number, persona_nome, plano, activo)
VALUES (1, 'OBRASNET / Casas LSF', 'flavianogesso@gmail.com', '+351XXXXXXXXX',
        '+351XXXXXXXXX', 'Felipe Cardoso', 'enterprise', true);

-- Resetar sequence
SELECT setval('tenants_id_seq', 1);

-- ============================================================
-- TABELA: credit_packages (catálogo de pacotes)
-- ============================================================
CREATE TABLE credit_packages (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(50) NOT NULL,              -- Starter, Growth, Professional, Enterprise
    creditos INTEGER NOT NULL,              -- 500, 1500, 5000, 15000
    preco_eur DECIMAL(10,2) NOT NULL,       -- 50, 120, 300, 750
    preco_por_credito DECIMAL(10,4) GENERATED ALWAYS AS (preco_eur / creditos) STORED,
    desconto_pct INTEGER DEFAULT 0,         -- 0, 20, 40, 50
    stripe_price_id VARCHAR(100),           -- Stripe Price ID
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW()
);

INSERT INTO credit_packages (nome, creditos, preco_eur, desconto_pct) VALUES
    ('Starter',      500,    50.00,  0),
    ('Growth',       1500,   120.00, 20),
    ('Professional', 5000,   300.00, 40),
    ('Enterprise',   15000,  750.00, 50);

-- ============================================================
-- TABELA: credit_balances (saldo em tempo real)
-- ============================================================
CREATE TABLE credit_balances (
    tenant_id INTEGER PRIMARY KEY REFERENCES tenants(id),
    saldo_actual INTEGER NOT NULL DEFAULT 0,
    total_comprado INTEGER NOT NULL DEFAULT 0,
    total_consumido INTEGER NOT NULL DEFAULT 0,
    ultima_compra TIMESTAMP,
    ultimo_consumo TIMESTAMP,
    alerta_baixo_enviado BOOLEAN DEFAULT false,  -- Flag para não spammar
    updated_at TIMESTAMP DEFAULT NOW()
);

-- OBRASNET começa com créditos ilimitados (999999)
INSERT INTO credit_balances (tenant_id, saldo_actual, total_comprado)
VALUES (1, 999999, 999999);

-- ============================================================
-- TABELA: credit_transactions (histórico de movimentos)
-- ============================================================
CREATE TABLE credit_transactions (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id),
    tipo VARCHAR(10) NOT NULL CHECK (tipo IN ('compra', 'consumo', 'bonus', 'reembolso')),
    creditos INTEGER NOT NULL,               -- positivo=entrada, negativo=saída
    saldo_apos INTEGER NOT NULL,             -- saldo depois da transacção
    -- Contexto da transacção
    accao VARCHAR(50),                       -- 'mensagem_whatsapp', 'planta_2d', 'orcamento_bom', etc.
    lead_id INTEGER,                         -- qual lead causou o consumo
    projeto_id INTEGER,                      -- qual projecto
    workflow_id VARCHAR(50),                 -- qual workflow N8N executou
    -- Pagamento (se compra)
    package_id INTEGER REFERENCES credit_packages(id),
    stripe_payment_id VARCHAR(100),
    -- Metadata
    descricao TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_credit_trans_tenant ON credit_transactions(tenant_id);
CREATE INDEX idx_credit_trans_created ON credit_transactions(created_at);
CREATE INDEX idx_credit_trans_tipo ON credit_transactions(tenant_id, tipo);

-- ============================================================
-- TABELA: credit_actions (preço de cada acção em créditos)
-- ============================================================
CREATE TABLE credit_actions (
    id SERIAL PRIMARY KEY,
    accao VARCHAR(50) NOT NULL UNIQUE,       -- identificador da acção
    nome_display VARCHAR(100),               -- nome amigável
    creditos INTEGER NOT NULL,               -- custo em créditos
    categoria VARCHAR(50),                   -- 'mensagem', 'design', 'orcamento', 'admin'
    workflow_id VARCHAR(50),                 -- workflow N8N que executa
    activo BOOLEAN DEFAULT true
);

INSERT INTO credit_actions (accao, nome_display, creditos, categoria, workflow_id) VALUES
    ('mensagem_whatsapp',     'Mensagem WhatsApp (IA)',        1,   'mensagem',  'GcLmgtWBpqtApjR7'),
    ('qualificacao_lead',     'Qualificação completa',         5,   'mensagem',  'GcLmgtWBpqtApjR7'),
    ('followup_msg',          'Follow-up automático (msg)',     2,   'mensagem',  'EWgbilxrkoE0dszE'),
    ('analise_pdm',           'Análise PDM + terreno',         10,  'admin',     'pCcjFg5dtaQqo9dQ'),
    ('orcamento_bom',         'Orçamento BOM completo',        30,  'orcamento', 'eV1txGMzmqOnuWyO'),
    ('planta_2d_simples',     'Planta 2D (1 opção)',           50,  'design',    'LZVsCIDeMAHXxFke'),
    ('planta_2d_dupla',       'Planta 2D (2 opções + valid.)', 80,  'design',    'LZVsCIDeMAHXxFke'),
    ('renders_3d_pack',       'Pack 7 Renders 3D',             100, 'design',    'mdS08sfQ3nhQ3HC7'),
    ('proposta_licenciamento','Proposta licenciamento PDF',     40,  'orcamento', 'JLDnddV05BepDVjw'),
    ('email_personalizado',   'Email personalizado',           3,   'mensagem',  '3lf0l82YSBo9BYYg'),
    ('agendar_visita',        'Agendamento visita',            5,   'admin',     'gPc93sP7IKzucGGI'),
    ('notificar_quente',      'Notificação lead quente',       1,   'admin',     'i9ZHdq0gy6EWwcNM'),
    ('consultar_terrenos',    'Consulta terrenos',             10,  'admin',     'MmNHju2hE8M1pPum'),
    ('servico_unitario',      'Serviço unitário',              15,  'orcamento', 'kgJKOIdrGMo538Bf'),
    ('instagram_dm',          'Instagram DM (resposta)',       3,   'mensagem',  'AKmb51meWZ2tlUoR');
```

### 2.2 Migração das Tabelas Existentes

**REGRA CRÍTICA:** Adicionar `tenant_id` com DEFAULT 1. Nunca perder dados.

```sql
-- ============================================================
-- MIGRAÇÃO: Adicionar tenant_id a todas as tabelas core
-- EXECUTAR EM TRANSACÇÃO — rollback se falhar
-- ============================================================
BEGIN;

-- 1. leads
ALTER TABLE leads ADD COLUMN IF NOT EXISTS tenant_id INTEGER DEFAULT 1 REFERENCES tenants(id);
CREATE INDEX IF NOT EXISTS idx_leads_tenant ON leads(tenant_id);
UPDATE leads SET tenant_id = 1 WHERE tenant_id IS NULL;

-- 2. projetos
ALTER TABLE projetos ADD COLUMN IF NOT EXISTS tenant_id INTEGER DEFAULT 1 REFERENCES tenants(id);
CREATE INDEX IF NOT EXISTS idx_projetos_tenant ON projetos(tenant_id);
UPDATE projetos SET tenant_id = 1 WHERE tenant_id IS NULL;

-- 3. plantas_geradas
ALTER TABLE plantas_geradas ADD COLUMN IF NOT EXISTS tenant_id INTEGER DEFAULT 1 REFERENCES tenants(id);
CREATE INDEX IF NOT EXISTS idx_plantas_tenant ON plantas_geradas(tenant_id);
UPDATE plantas_geradas SET tenant_id = 1 WHERE tenant_id IS NULL;

-- 4. orcamentos
ALTER TABLE orcamentos ADD COLUMN IF NOT EXISTS tenant_id INTEGER DEFAULT 1 REFERENCES tenants(id);
CREATE INDEX IF NOT EXISTS idx_orcamentos_tenant ON orcamentos(tenant_id);
UPDATE orcamentos SET tenant_id = 1 WHERE tenant_id IS NULL;

-- 5. n8n_chat_histories
ALTER TABLE n8n_chat_histories ADD COLUMN IF NOT EXISTS tenant_id INTEGER DEFAULT 1 REFERENCES tenants(id);
CREATE INDEX IF NOT EXISTS idx_chat_tenant ON n8n_chat_histories(tenant_id);
UPDATE n8n_chat_histories SET tenant_id = 1 WHERE tenant_id IS NULL;

-- 6. agent_learnings
ALTER TABLE agent_learnings ADD COLUMN IF NOT EXISTS tenant_id INTEGER DEFAULT 1 REFERENCES tenants(id);
CREATE INDEX IF NOT EXISTS idx_learnings_tenant ON agent_learnings(tenant_id);

-- 7. instagram_leads
ALTER TABLE instagram_leads ADD COLUMN IF NOT EXISTS tenant_id INTEGER DEFAULT 1 REFERENCES tenants(id);

-- 8. campanha_analise_planta (se existir)
ALTER TABLE campanha_analise_planta ADD COLUMN IF NOT EXISTS tenant_id INTEGER DEFAULT 1 REFERENCES tenants(id);

COMMIT;
```

### 2.3 Script de Deploy

**Ficheiro:** `scripts/db/migrate_multi_tenant.py`

```python
"""
Migração Multi-Tenant — SAASLSF Fase 1
REGRA: Sempre com backup antes. Sempre em transacção.
"""
import psycopg2
from datetime import datetime

def run_migration(conn_string, dry_run=True):
    conn = psycopg2.connect(conn_string)
    cur = conn.cursor()

    # 1. Backup label
    version = f"pre_saas_migration_{datetime.now().strftime('%Y%m%d_%H%M')}"
    print(f"[BACKUP] Version label: {version}")

    if dry_run:
        print("[DRY RUN] Queries listadas mas não executadas")
        # Listar todas as queries...
        conn.rollback()
    else:
        # Executar migração...
        conn.commit()

    cur.close()
    conn.close()
```

### 2.4 Verificação Pós-Migração

```sql
-- Confirmar que TODOS os registos têm tenant_id = 1
SELECT 'leads' as tabela, COUNT(*) as total, COUNT(tenant_id) as com_tenant FROM leads
UNION ALL
SELECT 'projetos', COUNT(*), COUNT(tenant_id) FROM projetos
UNION ALL
SELECT 'plantas_geradas', COUNT(*), COUNT(tenant_id) FROM plantas_geradas
UNION ALL
SELECT 'orcamentos', COUNT(*), COUNT(tenant_id) FROM orcamentos
UNION ALL
SELECT 'n8n_chat_histories', COUNT(*), COUNT(tenant_id) FROM n8n_chat_histories;

-- total DEVE ser = com_tenant para TODAS as tabelas
```

---

## 3. FASE 2: MOTOR DE CRÉDITOS

**Duração:** Semana 2-3
**Risco:** ALTO (afecta todas as interacções)

### 3.1 Workflow: Credit Manager (NOVO)

**ID sugerido:** Criar como sub-workflow reutilizável
**Trigger:** Chamado por TODOS os workflows que consomem créditos

```
Input: { tenant_id, accao, lead_id?, projeto_id? }
    ↓
[Code Node: Verificar Saldo]
    → SELECT saldo_actual FROM credit_balances WHERE tenant_id = $1
    ↓
[IF: saldo >= custo_accao]
    ↓ SIM                          ↓ NÃO
[Debitar Créditos]            [Bloquear + Notificar]
    ↓                              ↓
[Registar Transacção]         [Msg ao lead: "momento"]
    ↓                              ↓
[Retornar: OK]                [Telegram ao construtor:
                               "Créditos esgotados! Recarregue em..."]
                                   ↓
                              [Retornar: BLOCKED]
```

### 3.2 Code Node: Motor de Créditos

```javascript
// credit_engine.js — Code Node para N8N
// Chamado por TODOS os workflows que consomem créditos
// Input: $input.item.json = { tenant_id, accao, lead_id, projeto_id }

const tenantId = $input.item.json.tenant_id;
const accao = $input.item.json.accao;
const leadId = $input.item.json.lead_id || null;
const projetoId = $input.item.json.projeto_id || null;

// 1. Buscar custo da acção
const custoQuery = await this.helpers.httpRequest({
  method: 'POST',
  url: 'http://localhost:5678/api/v1/executions',
  // Alternativa: query directa ao PostgreSQL
});

// Na prática, usar PostgreSQL node:
// SELECT creditos FROM credit_actions WHERE accao = $1 AND activo = true
const custoCreditos = $input.item.json._custo_creditos; // Injectado pelo passo anterior

// 2. Verificar saldo (SELECT FOR UPDATE para evitar race conditions)
// SELECT saldo_actual FROM credit_balances WHERE tenant_id = $1 FOR UPDATE
const saldoActual = $input.item.json._saldo_actual;

if (saldoActual < custoCreditos) {
  return [{
    json: {
      status: 'BLOCKED',
      reason: 'insufficient_credits',
      saldo: saldoActual,
      custo: custoCreditos,
      tenant_id: tenantId
    }
  }];
}

// 3. Debitar
const novoSaldo = saldoActual - custoCreditos;

// UPDATE credit_balances
// SET saldo_actual = $1, total_consumido = total_consumido + $2,
//     ultimo_consumo = NOW(), alerta_baixo_enviado = CASE WHEN $1 <= 50 THEN false ELSE alerta_baixo_enviado END,
//     updated_at = NOW()
// WHERE tenant_id = $3

// INSERT INTO credit_transactions (tenant_id, tipo, creditos, saldo_apos, accao, lead_id, projeto_id, workflow_id)
// VALUES ($1, 'consumo', -$2, $3, $4, $5, $6, $7)

// 4. Alerta de saldo baixo (≤50 créditos)
let alerta = null;
if (novoSaldo <= 50 && !$input.item.json._alerta_enviado) {
  alerta = {
    tipo: 'saldo_baixo',
    mensagem: `⚠️ Saldo baixo: ${novoSaldo} créditos restantes. Recarregue em app.lsfbuilderpro.com/creditos`,
    tenant_id: tenantId
  };
  // UPDATE credit_balances SET alerta_baixo_enviado = true WHERE tenant_id = $1
}

return [{
  json: {
    status: 'OK',
    creditos_debitados: custoCreditos,
    saldo_anterior: saldoActual,
    saldo_actual: novoSaldo,
    tenant_id: tenantId,
    accao: accao,
    alerta: alerta
  }
}];
```

### 3.3 Funções SQL Auxiliares

```sql
-- ============================================================
-- FUNÇÃO: debitar_creditos (atómica, com FOR UPDATE)
-- Retorna: saldo_actual ou -1 se insuficiente
-- ============================================================
CREATE OR REPLACE FUNCTION debitar_creditos(
    p_tenant_id INTEGER,
    p_accao VARCHAR(50),
    p_lead_id INTEGER DEFAULT NULL,
    p_projeto_id INTEGER DEFAULT NULL,
    p_workflow_id VARCHAR(50) DEFAULT NULL
) RETURNS TABLE(status TEXT, saldo INTEGER, custo INTEGER) AS $$
DECLARE
    v_custo INTEGER;
    v_saldo INTEGER;
    v_novo_saldo INTEGER;
BEGIN
    -- Buscar custo da acção
    SELECT creditos INTO v_custo FROM credit_actions WHERE accao = p_accao AND activo = true;
    IF v_custo IS NULL THEN
        RETURN QUERY SELECT 'ERROR_ACTION_NOT_FOUND'::TEXT, 0, 0;
        RETURN;
    END IF;

    -- Lock + verificar saldo
    SELECT saldo_actual INTO v_saldo
    FROM credit_balances WHERE tenant_id = p_tenant_id FOR UPDATE;

    IF v_saldo IS NULL THEN
        RETURN QUERY SELECT 'ERROR_TENANT_NOT_FOUND'::TEXT, 0, v_custo;
        RETURN;
    END IF;

    IF v_saldo < v_custo THEN
        RETURN QUERY SELECT 'INSUFFICIENT_CREDITS'::TEXT, v_saldo, v_custo;
        RETURN;
    END IF;

    -- Debitar
    v_novo_saldo := v_saldo - v_custo;

    UPDATE credit_balances
    SET saldo_actual = v_novo_saldo,
        total_consumido = total_consumido + v_custo,
        ultimo_consumo = NOW(),
        alerta_baixo_enviado = CASE WHEN v_novo_saldo <= 50 THEN false ELSE alerta_baixo_enviado END,
        updated_at = NOW()
    WHERE tenant_id = p_tenant_id;

    INSERT INTO credit_transactions (tenant_id, tipo, creditos, saldo_apos, accao, lead_id, projeto_id, workflow_id, descricao)
    VALUES (p_tenant_id, 'consumo', -v_custo, v_novo_saldo, p_accao, p_lead_id, p_projeto_id, p_workflow_id,
            (SELECT nome_display FROM credit_actions WHERE accao = p_accao));

    RETURN QUERY SELECT 'OK'::TEXT, v_novo_saldo, v_custo;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- FUNÇÃO: comprar_creditos
-- ============================================================
CREATE OR REPLACE FUNCTION comprar_creditos(
    p_tenant_id INTEGER,
    p_package_id INTEGER,
    p_stripe_payment_id VARCHAR(100) DEFAULT NULL
) RETURNS TABLE(status TEXT, saldo_novo INTEGER, creditos_adicionados INTEGER) AS $$
DECLARE
    v_creditos INTEGER;
    v_saldo INTEGER;
BEGIN
    SELECT creditos INTO v_creditos FROM credit_packages WHERE id = p_package_id AND activo = true;
    IF v_creditos IS NULL THEN
        RETURN QUERY SELECT 'ERROR_PACKAGE_NOT_FOUND'::TEXT, 0, 0;
        RETURN;
    END IF;

    UPDATE credit_balances
    SET saldo_actual = saldo_actual + v_creditos,
        total_comprado = total_comprado + v_creditos,
        ultima_compra = NOW(),
        alerta_baixo_enviado = false,
        updated_at = NOW()
    WHERE tenant_id = p_tenant_id
    RETURNING saldo_actual INTO v_saldo;

    INSERT INTO credit_transactions (tenant_id, tipo, creditos, saldo_apos, package_id, stripe_payment_id, descricao)
    VALUES (p_tenant_id, 'compra', v_creditos, v_saldo, p_package_id, p_stripe_payment_id,
            (SELECT nome || ' (' || creditos || ' créditos)' FROM credit_packages WHERE id = p_package_id));

    RETURN QUERY SELECT 'OK'::TEXT, v_saldo, v_creditos;
END;
$$ LANGUAGE plpgsql;
```

---

## 4. FASE 3: ADAPTAÇÃO DOS WORKFLOWS N8N

**Duração:** Semana 3-5
**Risco:** ALTO — é aqui que as coisas partem se não tivermos cuidado
**REGRA #1 APLICA-SE:** Ler code COMPLETO antes de alterar QUALQUER node

### 4.1 Workflow Router (NOVO — ponto de entrada)

**Criar workflow:** `Tenant Router`
**Trigger:** Webhook que recebe TODAS as mensagens WhatsApp

```
[Webhook: /webhook/tenant-router]
    ↓
[Code: Identificar Tenant]
    → Buscar tenant por whatsapp_instance_id OU api_key no header
    → SELECT * FROM tenants WHERE whatsapp_instance_id = $1 AND activo = true
    ↓
[IF: Tenant encontrado E activo]
    ↓ SIM                          ↓ NÃO
[Injectar tenant_id            [Responder: "Serviço
 no payload]                    indisponível"]
    ↓
[Chamar Qualificador
 via executeWorkflow
 com tenant_id no input]
```

### 4.2 Modificações ao Qualificador (GcLmgtWBpqtApjR7 — 36 nodes)

**ATENÇÃO:** Este é o workflow mais crítico. 40.4k chars de prompt, 14 tools.

**Alterações necessárias (por ordem de prioridade):**

#### A) Receber tenant_id do Router
```javascript
// NO INÍCIO do Code Node principal (antes de qualquer lógica)
// Adicionar ao payload:
const tenantId = $input.item.json.tenant_id || 1; // fallback OBRASNET
```

#### B) Injectar tenant_id em TODAS as queries PostgreSQL
Actualmente as queries usam `queryReplacement` (corrigido em S133, 35/35 nodes).
**Para cada PostgreSQL node que faz SELECT/INSERT/UPDATE:**
```sql
-- ANTES:
SELECT * FROM leads WHERE telefone = $1
-- DEPOIS:
SELECT * FROM leads WHERE telefone = $1 AND tenant_id = $2
```

**Lista de nodes PostgreSQL a alterar no Qualificador:**
1. Buscar Lead existente → adicionar `AND tenant_id = $2`
2. Criar Lead novo → adicionar `tenant_id` no INSERT
3. Criar Projeto → adicionar `tenant_id` no INSERT
4. Buscar Projetos → adicionar `AND tenant_id = $2`
5. Guardar Chat History → adicionar `tenant_id` no INSERT
6. Qualquer outro SELECT/INSERT (verificar todos 36 nodes)

#### C) Debitar créditos ANTES de cada tool call
```javascript
// Antes de chamar qualquer sub-workflow (Gerar Planta, Orçamento, etc.)
// Inserir um passo de verificação:

// 1. Determinar acção
const accao = 'planta_2d_dupla'; // depende do tool

// 2. Chamar função debitar_creditos
// SELECT * FROM debitar_creditos($tenantId, $accao, $leadId, $projetoId)

// 3. Se status != 'OK', NÃO executar o tool
// Em vez disso, responder ao lead: "Estamos a processar o seu pedido, por favor aguarde"
// E notificar o construtor via Telegram: "Créditos insuficientes para [acção]"
```

#### D) Personalizar persona por tenant
```javascript
// No início do prompt do agente, substituir:
// "Sou o Felipe Cardoso, consultor da OBRASNET"
// Por:
const tenant = $input.item.json._tenant_config;
const persona = `Sou o ${tenant.persona_nome}, consultor da ${tenant.nome_empresa}`;
const saudacao = tenant.saudacao;
const tom = tenant.persona_tom;
```

### 4.3 Modificações aos Sub-Workflows

Cada sub-workflow precisa de receber e propagar `tenant_id`:

| Workflow | ID | Alterações |
|----------|-----|-----------|
| **Gerar Planta** | LZVsCIDeMAHXxFke | Receber tenant_id, INSERT plantas_geradas com tenant_id, debitar 50-80 cr. |
| **Orcamentista** | eV1txGMzmqOnuWyO | Receber tenant_id, INSERT orcamentos com tenant_id, debitar 30 cr. |
| **Gerar 3D** | mdS08sfQ3nhQ3HC7 | Receber tenant_id, debitar 100 cr. |
| **Follow-up** | EWgbilxrkoE0dszE | Receber tenant_id, debitar 2 cr/msg, SELECT leads WHERE tenant_id |
| **Agendar Visita** | gPc93sP7IKzucGGI | Receber tenant_id, debitar 5 cr., notificar Telegram do tenant |
| **Enviar Email** | 3lf0l82YSBo9BYYg | Receber tenant_id, debitar 3 cr., usar email do tenant |
| **Terrenos** | MmNHju2hE8M1pPum | Receber tenant_id, debitar 10 cr. (terrenos são shared) |
| **PDM** | pCcjFg5dtaQqo9dQ | Receber tenant_id, debitar 10 cr. (PDM é shared) |
| **Proposta** | JLDnddV05BepDVjw | Receber tenant_id, debitar 40 cr., marca branca no PDF |
| **Servico Unitario** | kgJKOIdrGMo538Bf | Receber tenant_id, debitar 15 cr. |
| **Notificar Quente** | i9ZHdq0gy6EWwcNM | Receber tenant_id, debitar 1 cr., Telegram do tenant |
| **Instagram** | AKmb51meWZ2tlUoR | Receber tenant_id, debitar 3 cr/msg |
| **Guardar Planta** | cJMQSnMhryaoCrWI | Receber tenant_id, INSERT com tenant_id |
| **Listar Projetos** | 1g6ZtK2leCVdv9Lp | Receber tenant_id, SELECT WHERE tenant_id |

### 4.4 Padrão de Alteração (Template para cada workflow)

```
ANTES de alterar qualquer workflow:
1. client.fetch_workflow(workflow_id) → guardar backup
2. Ler TODOS os Code Nodes do workflow
3. Listar TODAS as queries PostgreSQL
4. Para cada query: adicionar tenant_id
5. No primeiro node: extrair tenant_id do input
6. Antes de cada acção billable: chamar debitar_creditos
7. Testar com tenant_id = 1 (OBRASNET) — deve funcionar exactamente como antes
8. Deploy com version_label: "saas_tenant_v1"
```

### 4.5 Dados Partilhados vs Dados por Tenant

| Tabela | Partilhada? | Razão |
|--------|-------------|-------|
| precos_materiais | SIM | Preços são os mesmos para todos (mercado PT) |
| perfis_lsf_specs | SIM | Especificações técnicas universais |
| bom_referencia | SIM | BOMs de referência universais |
| bom_regras_escala | SIM | Regras de escala universais |
| composicoes | SIM | Estilos decorativos universais |
| pdm | SIM | Regulamentos municipais universais |
| terrenos | SIM | Base de terrenos partilhada |
| leads | POR TENANT | Cada construtor tem os seus leads |
| projetos | POR TENANT | Cada construtor tem os seus projectos |
| plantas_geradas | POR TENANT | Plantas pertencem ao projecto do tenant |
| orcamentos | POR TENANT | Orçamentos pertencem ao projecto do tenant |
| n8n_chat_histories | POR TENANT | Conversas são privadas |
| agent_learnings | POR TENANT | Avaliação por tenant |

---

## 5. FASE 4: MARCA BRANCA

**Duração:** Semana 5-6
**Risco:** BAIXO

### 5.1 Personalização do Agente

Cada tenant configura na tabela `tenants`:
- `persona_nome` → Nome do agente (ex: "Miguel", "Ana", "Carlos")
- `persona_tom` → Tom de voz (ex: "formal e técnico", "casual e amigável")
- `saudacao` → Mensagem de boas-vindas personalizada
- `cor_primaria` → Cor da marca nos PDFs
- `logo_url` → Logo nos PDFs e propostas

### 5.2 PDFs com Marca Branca

**Workflows afectados:** Orcamentista (eV1txGMzmqOnuWyO) + Proposta (JLDnddV05BepDVjw)

```javascript
// No template HTML dos PDFs (antes de chamar html2pdf):
const tenant = await getTenantConfig(tenantId);
const html = `
<div style="text-align: center; margin-bottom: 30px;">
  <img src="${tenant.logo_url}" height="60" />
  <h1 style="color: ${tenant.cor_primaria};">${tenant.nome_empresa}</h1>
</div>
<!-- ... resto do PDF ... -->
<footer style="color: ${tenant.cor_primaria};">
  ${tenant.nome_empresa} | ${tenant.telefone} | ${tenant.email_contacto}
</footer>
`;
```

### 5.3 WhatsApp: Ligação por QR Code (Evolution API)

O construtor liga o WhatsApp ao sistema lendo um QR code — exactamente como ligar o WhatsApp Web. É o método mais profissional: sem instalações, sem configurações técnicas, 10 segundos.

#### Fluxo Completo de Ligação WhatsApp

```
PASSO 1 — Construtor clica "Ligar WhatsApp" no portal (app.lsfbuilderpro.com/configuracao/whatsapp)
    ↓
PASSO 2 — Portal chama API: POST /api/whatsapp/setup
    ↓
PASSO 3 — Backend cria instância no Evolution API:
    POST https://evo.lsfbuilderpro.com/instance/create
    Body: { instanceName: "tenant_7", qrcode: true, integration: "WHATSAPP-BAILEYS" }
    ↓
PASSO 4 — Evolution API retorna QR code (base64 image)
    ↓
PASSO 5 — Portal mostra QR code ao construtor com instruções:
    "Abra o WhatsApp no telemóvel → Menu (⋮) → Dispositivos ligados → Ligar dispositivo → Leia este código"
    ↓
PASSO 6 — Construtor lê o QR code com o telemóvel (10 segundos)
    ↓
PASSO 7 — Evolution API confirma conexão (webhook callback)
    ↓
PASSO 8 — Portal mostra: "✅ WhatsApp ligado! O [nome agente] já está a atender no seu número."
    ↓
PASSO 9 — Backend guarda na BD:
    UPDATE tenants SET whatsapp_instance_id = 'tenant_7', whatsapp_number = '+351 9XX', whatsapp_status = 'connected' WHERE id = 7
    ↓
PASSO 10 — Configurar webhook da instância para receber mensagens:
    PUT https://evo.lsfbuilderpro.com/webhook/set/tenant_7
    Body: { url: "https://n8n.lsfbuilderpro.com/webhook/tenant-router", events: ["messages.upsert"] }
```

#### Código do Endpoint de Setup

```javascript
// POST /api/whatsapp/setup — chamado pelo portal self-service
app.post('/api/whatsapp/setup', async (req, res) => {
  const { tenant_id } = req.body; // autenticado via magic link session

  const instanceName = `tenant_${tenant_id}`;

  // 1. Criar instância no Evolution API
  const createResp = await fetch('https://evo.lsfbuilderpro.com/instance/create', {
    method: 'POST',
    headers: { 'apikey': EVO_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      instanceName,
      qrcode: true,
      integration: 'WHATSAPP-BAILEYS'
    })
  });
  const instance = await createResp.json();

  // 2. Guardar instance_id na BD
  await db.query(
    'UPDATE tenants SET whatsapp_instance_id = $1, whatsapp_status = $2, updated_at = NOW() WHERE id = $3',
    [instanceName, 'waiting_qr', tenant_id]
  );

  // 3. Configurar webhook para receber mensagens deste tenant
  await fetch(`https://evo.lsfbuilderpro.com/webhook/set/${instanceName}`, {
    method: 'PUT',
    headers: { 'apikey': EVO_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      url: `https://n8n.lsfbuilderpro.com/webhook/tenant-router?tenant_id=${tenant_id}`,
      webhook_by_events: true,
      events: ['messages.upsert', 'connection.update']
    })
  });

  // 4. Retornar QR code para o portal mostrar
  res.json({
    status: 'waiting_qr',
    qr_code: instance.qrcode?.base64 || null,  // imagem base64 do QR
    instance_name: instanceName,
    instructions: 'Abra o WhatsApp → Menu → Dispositivos ligados → Ligar dispositivo → Leia o código'
  });
});

// Webhook callback: Evolution API confirma conexão
app.post('/api/whatsapp/connection-update', async (req, res) => {
  const { instance, data } = req.body;
  const tenantId = instance.replace('tenant_', '');

  if (data.state === 'open') {
    // Conexão estabelecida!
    await db.query(
      'UPDATE tenants SET whatsapp_status = $1, whatsapp_number = $2, updated_at = NOW() WHERE id = $3',
      ['connected', data.phoneNumber, tenantId]
    );

    // Notificar construtor via email
    // "✅ WhatsApp ligado com sucesso! O seu agente já está activo."

    // Notificar Flaviano via Telegram
    // "🆕 Tenant #X ligou WhatsApp: +351 XXX XXX XXX"
  }

  res.json({ received: true });
});
```

#### Página do Portal: /configuracao/whatsapp

```
┌─────────────────────────────────────────────────┐
│  Ligar WhatsApp                                  │
│                                                   │
│  Estado: 🔴 Não ligado                           │
│                                                   │
│  ┌───────────────┐                               │
│  │               │  1. Abra o WhatsApp no        │
│  │   [QR CODE]   │     telemóvel                 │
│  │               │  2. Toque em Menu (⋮)         │
│  │               │  3. Dispositivos ligados      │
│  └───────────────┘  4. Ligar dispositivo         │
│                      5. Leia este código          │
│                                                   │
│  ⏳ À espera da leitura do código...             │
│                                                   │
│  [Gerar novo código]  (expira em 60 segundos)    │
└─────────────────────────────────────────────────┘

--- Após leitura bem-sucedida: ---

┌─────────────────────────────────────────────────┐
│  WhatsApp                                        │
│                                                   │
│  Estado: 🟢 Ligado                               │
│  Número: +351 912 345 678                        │
│  Ligado desde: 5 Abril 2026, 14:32              │
│                                                   │
│  O agente "Miguel" está activo neste número.     │
│  Todas as mensagens recebidas serão respondidas  │
│  automaticamente.                                 │
│                                                   │
│  [Desligar WhatsApp]  [Testar envio]             │
└─────────────────────────────────────────────────┘
```

#### Reconexão Automática

O WhatsApp pode desligar a sessão se o telemóvel ficar sem internet durante muito tempo. Para lidar com isto:

```javascript
// Health check por tenant (adicionar ao workflow Health Check existente — r5erAUczAlsiBuB5)
// Executar a cada 30 minutos para CADA tenant activo

// GET https://evo.lsfbuilderpro.com/instance/connectionState/tenant_7
// Se state !== 'open':
//   1. UPDATE tenants SET whatsapp_status = 'disconnected'
//   2. Email ao construtor: "⚠️ WhatsApp desligado. Aceda ao portal para reconectar."
//   3. Telegram a Flaviano: "⚠️ Tenant #7 desligou WhatsApp"
```

#### Limitações e Migração Futura

**Limitação actual (Evolution API + QR code):**
- WhatsApp permite máximo 4 dispositivos ligados por número
- Se o construtor desligar o telemóvel >14 dias, a sessão expira → novo QR code necessário
- Mensagens em massa (>1000/dia) podem causar ban do número pelo WhatsApp

**Migração futura (quando >10 construtores): WhatsApp Business Cloud API (Meta)**
- Não depende de QR code nem sessão — número verificado permanente
- Templates de mensagem pré-aprovados pela Meta (obrigatório)
- Sem risco de ban, sem limite de dispositivos
- Custo: ~€0.05-0.10 por conversa de 24h (Meta cobra)
- Requer: Meta Business Manager verificado + app approval
- Timeline: implementar quando atingirmos 10+ construtores pagantes
- **Nota:** A alteração no código é mínima — mudar de Evolution API para Cloud API nos HTTP nodes. O router tenant, créditos, e marca branca ficam iguais.

---

## 6. FASE 5: PORTAL SELF-SERVICE + STRIPE

**Duração:** Semana 6-8
**Risco:** MÉDIO

### 6.1 Stack do Portal

```
Frontend: Next.js (já usado na landing page casaslsf.com, replicar para lsfbuilderpro.com)
Backend: FastAPI (já existe para campanha analise-planta)
Auth: Magic link por email (sem passwords)
Pagamentos: Stripe Checkout + MB Way (via Stripe)
```

### 6.2 Páginas do Portal

```
/login                → Magic link (Resend API)
/dashboard            → Saldo, consumo últimos 30 dias, leads recentes
/creditos             → Comprar pacotes (Stripe Checkout)
/creditos/historico   → Tabela credit_transactions
/leads                → Lista de leads com fase + créditos gastos
/configuracao         → Persona, logo, saudação, cor
/configuracao/whatsapp → QR code para ligar WhatsApp
/relatorios           → KPIs: leads/semana, conversão, custo/lead
```

### 6.3 Integração Stripe

```javascript
// Criar Checkout Session para compra de créditos
const stripe = require('stripe')(STRIPE_SECRET_KEY);

app.post('/api/buy-credits', async (req, res) => {
  const { tenant_id, package_id } = req.body;

  const pkg = await db.query('SELECT * FROM credit_packages WHERE id = $1', [package_id]);

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    // MB Way via Stripe (Portugal):
    // payment_method_types: ['card', 'multibanco'],
    line_items: [{
      price: pkg.stripe_price_id,  // Preço pré-criado no Stripe
      quantity: 1,
    }],
    mode: 'payment',
    success_url: `https://app.lsfbuilderpro.com/creditos?success=true&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `https://app.lsfbuilderpro.com/creditos?cancelled=true`,
    metadata: {
      tenant_id: tenant_id,
      package_id: package_id,
    }
  });

  res.json({ url: session.url });
});

// Webhook Stripe → N8N → Creditar
// POST /webhook/stripe-credit-purchase
app.post('/webhook/stripe', async (req, res) => {
  const event = stripe.webhooks.constructEvent(req.body, sig, WEBHOOK_SECRET);

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const { tenant_id, package_id } = session.metadata;

    // Chamar função SQL
    await db.query('SELECT * FROM comprar_creditos($1, $2, $3)',
      [tenant_id, package_id, session.payment_intent]);

    // Notificar tenant via Telegram
    // "✅ +1500 créditos adicionados! Saldo actual: 2340 créditos"
  }

  res.json({ received: true });
});
```

### 6.4 Workflow N8N: Stripe Webhook Handler (NOVO)

```
[Webhook: POST /webhook/stripe-payment]
    ↓
[Code: Validar Stripe Signature]
    ↓
[IF: event.type === 'checkout.session.completed']
    ↓
[PostgreSQL: SELECT * FROM comprar_creditos($1, $2, $3)]
    ↓
[Telegram: Notificar tenant — "✅ Créditos adicionados!"]
    ↓
[Email: Factura via Resend]
```

---

## 7. FASE 6: ONBOARDING + TRIAL

**Duração:** Semana 8-9
**Risco:** BAIXO

### 7.1 Fluxo de Onboarding

```
1. Construtor preenche formulário na landing page
    → Nome, empresa, email, telefone, nº leads/mês

2. Webhook N8N recebe dados
    → INSERT INTO tenants (...)
    → INSERT INTO credit_balances (tenant_id, saldo_actual) VALUES ($1, 500) -- trial
    → INSERT INTO credit_transactions (tipo='bonus', creditos=500, descricao='Trial gratuito')

3. Email automático (Resend)
    → Bem-vindo! 500 créditos grátis
    → Link para configurar persona
    → Link para ligar WhatsApp (QR code)
    → Link para agendar onboarding call (Google Calendar)

4. Telegram a Flaviano
    → "🆕 Novo construtor registado: [empresa] — [leads/mês]"

5. Onboarding call (30 min)
    → Demo ao vivo com lead real do construtor
    → Configurar persona + saudação
    → Activar WhatsApp instance

6. Trial activo (14 dias, 500 créditos)
    → Monitorizar uso diário
    → Email dia 7: "Já usou X créditos, Y leads qualificados"
    → Email dia 12: "Faltam 2 dias! Saldo: Z créditos"
    → Email dia 14: "Trial terminou. Compre pacote para continuar"
```

### 7.2 Workflow: Onboarding (NOVO)

**ID sugerido:** Criar como workflow principal com schedule para trial reminders

```
[Webhook: POST /webhook/novo-construtor]
    ↓
[PostgreSQL: INSERT tenants + credit_balances + credit_transactions]
    ↓
[Resend: Email boas-vindas com template HTML]
    ↓
[Telegram: Notificar Flaviano]
    ↓
[Schedule: Cron diário]
    → SELECT * FROM tenants WHERE trial_ate IS NOT NULL
    → Para cada tenant em trial:
      → Dia 7: email progresso
      → Dia 12: email urgência
      → Dia 14: email expiração
      → Dia 15+: desactivar (activo = false) SE saldo = 0
```

---

## 8. FASE 7: MONITORIZAÇÃO + ANALYTICS

**Duração:** Semana 9-10
**Risco:** BAIXO

### 8.1 Dashboard KPIs por Tenant (adaptar workflow existente)

**Workflow:** Dashboard KPIs (iZFE00PmnKvNvQ5k)
**Alteração:** Adicionar tenant_id como parâmetro

```sql
-- KPIs por tenant
SELECT
    t.nome_empresa,
    cb.saldo_actual,
    cb.total_consumido,
    (SELECT COUNT(*) FROM leads l WHERE l.tenant_id = t.id) as total_leads,
    (SELECT COUNT(*) FROM leads l WHERE l.tenant_id = t.id AND l.created_at > NOW() - INTERVAL '7 days') as leads_7d,
    (SELECT COUNT(*) FROM orcamentos o WHERE o.tenant_id = t.id) as total_orcamentos,
    (SELECT COUNT(*) FROM plantas_geradas p WHERE p.tenant_id = t.id) as total_plantas,
    (SELECT ROUND(cb.total_consumido::decimal / NULLIF((SELECT COUNT(*) FROM leads l WHERE l.tenant_id = t.id), 0), 1)) as creditos_por_lead,
    (SELECT ROUND(cb.total_consumido * (SELECT preco_por_credito FROM credit_packages WHERE nome = t.plano) /
            NULLIF((SELECT COUNT(*) FROM leads l WHERE l.tenant_id = t.id), 0), 2)) as custo_por_lead_eur
FROM tenants t
JOIN credit_balances cb ON cb.tenant_id = t.id
WHERE t.id = $1;
```

### 8.2 Relatório Semanal por Tenant (adaptar workflow existente)

**Workflow:** Relatorio Semanal (31dzynulE6VmFOSb)
**Alteração:** Executar para CADA tenant activo

```
[Schedule: Segunda 8h]
    ↓
[PostgreSQL: SELECT * FROM tenants WHERE activo = true]
    ↓
[Loop: Para cada tenant]
    ↓
[PostgreSQL: KPIs da semana para este tenant]
    ↓
[Code: Formatar relatório]
    ↓
[Resend: Enviar email ao tenant com KPIs]
    ↓
[Telegram: Se tenant tem telegram_chat_id, enviar resumo]
```

### 8.3 Alertas Automáticos

| Alerta | Trigger | Canal | Template |
|--------|---------|-------|----------|
| Saldo baixo (≤50 cr.) | Após cada débito | Telegram + Email | "⚠️ Saldo baixo: X créditos. Recarregue em [link]" |
| Saldo esgotado (0 cr.) | Após débito que zera | Telegram + Email | "🔴 Sem créditos! Leads não serão respondidos. [link]" |
| Trial expira em 2 dias | Cron diário | Email | "Trial expira dia X. Compre pacote para continuar" |
| Lead quente detectado | Qualificação | Telegram | "🔥 Lead quente: [nome] — T3 150m² — [zona]" |
| Novo lead | Primeira mensagem | Telegram | "📥 Novo lead: [nome] via WhatsApp" |
| Compra realizada | Stripe webhook | Telegram + Email | "✅ +[X] créditos! Saldo: [Y]" |
| Relatório semanal | Segunda 8h | Email | Resumo KPIs da semana |

### 8.4 Auto-Avaliação por Tenant

**Workflow:** Auto-Avaliacao Felipe (lkKzZIsTyd3hLmLW)
**Alteração:** Executar para cada tenant, guardar com tenant_id

```sql
-- Adaptar query existente
INSERT INTO agent_learnings (tenant_id, lead_id, session_id, conversation_score, learnings, ...)
VALUES ($1, ...);

-- Score por tenant (dashboard)
SELECT tenant_id,
       AVG(conversation_score) as score_medio,
       COUNT(*) as conversas_avaliadas
FROM agent_learnings
WHERE created_at > NOW() - INTERVAL '30 days'
GROUP BY tenant_id;
```

---

## 9. TABELA DE CRÉDITOS POR ACÇÃO

| Acção | Créditos | Custo API real | Receita (Starter €0.10) | Margem |
|-------|----------|---------------|------------------------|--------|
| Mensagem WhatsApp (resposta IA) | 1 | €0,008 | €0,10 | 12.5x |
| Qualificação completa de lead | 5 | €0,04 | €0,50 | 12.5x |
| Follow-up automático (por msg) | 2 | €0,01 | €0,20 | 20x |
| Análise PDM + terreno | 10 | €0,05 | €1,00 | 20x |
| Consulta terrenos | 10 | €0,03 | €1,00 | 33x |
| Orçamento BOM completo | 30 | €0,15 | €3,00 | 20x |
| Planta 2D (1 opção) | 50 | €0,40 | €5,00 | 12.5x |
| Planta 2D (2 opções + validação) | 80 | €0,70 | €8,00 | 11.4x |
| Renders 3D (pack 7) | 100 | €1,50 | €10,00 | 6.7x |
| Proposta licenciamento PDF | 40 | €0,30 | €4,00 | 13.3x |
| Email personalizado | 3 | €0,02 | €0,30 | 15x |
| Agendamento visita | 5 | €0,01 | €0,50 | 50x |
| Notificação lead quente | 1 | €0,001 | €0,10 | 100x |
| Instagram DM resposta | 3 | €0,02 | €0,30 | 15x |
| Serviço unitário | 15 | €0,10 | €1,50 | 15x |

**Margem média ponderada: ~15x (93% margem bruta)**

---

## 10. RISCOS E CONTINGÊNCIAS

| # | Risco | Prob. | Impacto | Mitigação |
|---|-------|-------|---------|-----------|
| R1 | Migração BD parte sistema actual | Média | CRÍTICO | Backup OBRIGATÓRIO antes. Transacção SQL. Rollback imediato se falhar. Testar em staging primeiro. |
| R2 | Race condition nos créditos (double-spending) | Alta | Alto | `FOR UPDATE` no PostgreSQL. Função `debitar_creditos` é atómica. |
| R3 | Qualificador parte ao injectar tenant_id | Média | CRÍTICO | REGRA #1: ler code COMPLETO. Testar com tenant_id=1 antes de qualquer outro. `let` antes de if/else. |
| R4 | Evolution API não suporta multi-instance | Baixa | Alto | Já suporta (verificado). Alternativa: um número, routing por webhook path. |
| R5 | Custos API escalam com nº tenants | Média | Médio | Margem 15x absorve 3-5x de aumento. Cache de respostas frequentes. Rate limiting por tenant. |
| R6 | Stripe rejeita pagamentos PT (MB Way) | Baixa | Médio | Stripe suporta MB Way em PT. Alternativa: Eupago, IfthenPay. |
| R7 | Construtor não entende sistema de créditos | Alta | Médio | Dashboard simples. Alertas proactivos. Onboarding call 30min. FAQ. |
| R8 | $input vs $('NodeName') ao inserir nodes | Alta | Alto | REGRA #3: verificar que nodes seguintes usam referência correcta. |

---

## 11. CHECKLIST DE DEPLOY

### Pré-Deploy (cada fase)
- [ ] Backup de TODOS os workflows afectados (`client.fetch_workflow`)
- [ ] Backup da BD (`pg_dump`)
- [ ] Version label obrigatório no deploy
- [ ] Testar com tenant_id = 1 (OBRASNET) — sistema actual DEVE funcionar igual

### Fase 1: Multi-Tenant BD
- [ ] Criar tabela `tenants` com OBRASNET como id=1
- [ ] Criar tabela `credit_packages` com 4 pacotes
- [ ] Criar tabela `credit_balances` com OBRASNET saldo=999999
- [ ] Criar tabela `credit_transactions`
- [ ] Criar tabela `credit_actions` com 15 acções
- [ ] Migrar `leads` (ADD tenant_id DEFAULT 1)
- [ ] Migrar `projetos` (ADD tenant_id DEFAULT 1)
- [ ] Migrar `plantas_geradas` (ADD tenant_id DEFAULT 1)
- [ ] Migrar `orcamentos` (ADD tenant_id DEFAULT 1)
- [ ] Migrar `n8n_chat_histories` (ADD tenant_id DEFAULT 1)
- [ ] Migrar `agent_learnings` (ADD tenant_id DEFAULT 1)
- [ ] Migrar `instagram_leads` (ADD tenant_id DEFAULT 1)
- [ ] Verificar: `SELECT COUNT(*) WHERE tenant_id IS NULL` = 0 em todas
- [ ] Criar funções SQL: `debitar_creditos`, `comprar_creditos`
- [ ] **TESTAR:** Qualificador funciona normalmente (OBRASNET, tenant_id=1)

### Fase 2: Motor de Créditos
- [ ] Criar workflow Credit Manager (sub-workflow)
- [ ] Testar `debitar_creditos` com dados reais
- [ ] Testar race condition (2 requests simultâneos)
- [ ] Testar saldo insuficiente (mensagem de bloqueio)
- [ ] Testar alerta saldo baixo
- [ ] **TESTAR:** Pipeline completo (lead → planta → orçamento) debita créditos correctamente

### Fase 3: Workflows Multi-Tenant
- [ ] Criar Tenant Router workflow
- [ ] Modificar Qualificador (GcLmgtWBpqtApjR7) — tenant_id em queries
- [ ] Modificar Gerar Planta (LZVsCIDeMAHXxFke) — tenant_id
- [ ] Modificar Orcamentista (eV1txGMzmqOnuWyO) — tenant_id
- [ ] Modificar Gerar 3D (mdS08sfQ3nhQ3HC7) — tenant_id
- [ ] Modificar Follow-up (EWgbilxrkoE0dszE) — tenant_id
- [ ] Modificar Agendar Visita (gPc93sP7IKzucGGI) — tenant_id
- [ ] Modificar Enviar Email (3lf0l82YSBo9BYYg) — tenant_id
- [ ] Modificar restantes 7 sub-workflows — tenant_id
- [ ] **TESTAR:** Pipeline OBRASNET (tenant_id=1) funciona 100% igual
- [ ] **TESTAR:** Criar tenant_id=2 de teste, enviar mensagem, verificar isolamento

### Fase 4: Marca Branca
- [ ] Templates PDF com logo/cor dinâmica
- [ ] Prompt do agente com persona dinâmica
- [ ] Evolution API multi-instance
- [ ] **TESTAR:** PDF gerado com marca do tenant

### Fase 5: Portal + Stripe
- [ ] Portal Next.js com auth (magic link)
- [ ] Páginas: dashboard, créditos, leads, config
- [ ] Stripe Checkout integrado
- [ ] MB Way / Multibanco activo
- [ ] Webhook Stripe → N8N → creditar
- [ ] **TESTAR:** Comprar pacote → créditos aparecem

### Fase 6: Onboarding + Trial
- [ ] Workflow onboarding (formulário → tenant → 500 cr. grátis)
- [ ] Emails automáticos (dia 1, 7, 12, 14)
- [ ] **TESTAR:** Simular registo completo

### Fase 7: Analytics
- [ ] Dashboard KPIs por tenant
- [ ] Relatório semanal por tenant
- [ ] Auto-avaliação por tenant
- [ ] Alertas automáticos (saldo baixo, expiração trial)
- [ ] **TESTAR:** Relatório semanal com dados de teste

---

## TIMELINE RESUMIDA

```
Semana 1-2:  BD Multi-Tenant (tabelas + migração + funções SQL)
Semana 2-3:  Motor de Créditos (workflow + code + testes)
Semana 3-5:  Adaptação 14 Workflows (tenant_id + créditos)
Semana 5-6:  Marca Branca (persona + PDFs + WhatsApp)
Semana 6-8:  Portal Self-Service (Next.js + Stripe)
Semana 8-9:  Onboarding + Trial (workflow + emails)
Semana 9-10: Analytics + Alertas
---
Semana 10:   PRIMEIRO CONSTRUTOR PAGO 🎯
```

**Custo estimado de implementação:** 0€ (tudo feito internamente)
**Custo de infraestrutura adicional:** ~€50-100/mês (Evolution API instances + Next.js hosting)
**Receita do primeiro mês:** €50-300 (1-3 construtores piloto)
**Break-even:** Mês 2 (5+ construtores a €120/mês)

---

*Documento vivo. Actualizar após cada fase completada.*
*Regras CLAUDE.md aplicam-se a TODAS as implementações deste plano.*

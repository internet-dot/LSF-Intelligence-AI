-- ============================================================
-- LSF Intelligence - Query de Resgate de Leads
-- Workflow: Visual Hook Automático (Cron 1h)
-- ============================================================

-- OBJETIVO: Encontrar leads "frios" para reativar com Visual Hook
-- Condições:
--   1. Status = aguardando pagamento da viabilidade
--   2. Última mensagem > 24 horas
--   3. NÃO recebeu Visual Hook ainda
--   4. Tem dados visuais suficientes

-- ============================================================
-- QUERY PRINCIPAL (use no n8n PostgreSQL Node)
-- ============================================================

SELECT 
    l.id AS lead_id,
    l.nome,
    l.whatsapp,
    l.pontos,
    l.dados_extraidos,
    l.dados_extraidos->>'tipologia' AS tipologia,
    l.dados_extraidos->>'formato' AS formato,
    l.dados_extraidos->>'area_m2' AS area_m2,
    l.dados_extraidos->'extras' AS extras,
    l.ultimo_contato,
    ROUND(EXTRACT(EPOCH FROM (NOW() - l.ultimo_contato)) / 3600) AS horas_sem_contato
FROM leads l
WHERE 
    -- Condição 1: Aguardando pagamento
    l.status = 'aguardando_pagamento_viabilidade'
    
    -- Condição 2: Sem contato há mais de 24h
    AND l.ultimo_contato < NOW() - INTERVAL '24 hours'
    
    -- Condição 3: Não recebeu visual hook
    AND (l.visual_hook_sent IS NULL OR l.visual_hook_sent = FALSE)
    
    -- Condição 4: Tem dados visuais
    AND l.dados_extraidos->>'tipologia' IS NOT NULL
    
ORDER BY l.pontos DESC, l.ultimo_contato ASC
LIMIT 10;


-- ============================================================
-- QUERY: Marcar lead como "visual hook enviado"
-- (Execute após enviar a imagem com sucesso)
-- ============================================================

-- UPDATE leads 
-- SET 
--     visual_hook_sent = TRUE,
--     visual_hook_sent_at = NOW(),
--     ultimo_contato = NOW()
-- WHERE id = {{ $json.lead_id }};


-- ============================================================
-- MIGRAÇÃO: Adicionar colunas necessárias
-- (Execute UMA VEZ no setup)
-- ============================================================

ALTER TABLE leads ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'novo';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS visual_hook_sent BOOLEAN DEFAULT FALSE;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS visual_hook_sent_at TIMESTAMP;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS ultimo_contato TIMESTAMP DEFAULT NOW();


-- ============================================================
-- QUERY: Buscar histórico para contexto
-- ============================================================

-- SELECT mensagem, remetente, timestamp
-- FROM conversas
-- WHERE lead_id = {{ $json.lead_id }}
-- ORDER BY timestamp DESC
-- LIMIT 20;

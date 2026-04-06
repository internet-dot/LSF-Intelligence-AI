-- ============================================================
-- SAASLSF — Script 5: ROW-LEVEL SECURITY (RLS)
-- ============================================================
-- Data: 2026-04-06
-- PRÉ-REQUISITO: saas_001 a 004 já executados
-- Protecção: impede acesso cross-tenant ao nível da BD
-- Usa: current_setting('app.current_tenant_id')
-- O backend DEVE fazer SET app.current_tenant_id = X antes de queries
-- ============================================================

-- ============================================================
-- 1. Activar RLS em todas as tabelas tenant-scoped
-- ============================================================
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE projetos ENABLE ROW LEVEL SECURITY;
ALTER TABLE plantas_geradas ENABLE ROW LEVEL SECURITY;
ALTER TABLE orcamentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE n8n_chat_histories ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_learnings ENABLE ROW LEVEL SECURITY;
ALTER TABLE instagram_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_balances ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_transactions ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 2. Políticas: cada tenant só vê os seus dados
-- Padrão: tenant_id = current_setting('app.current_tenant_id')::int
-- ============================================================

-- LEADS
CREATE POLICY tenant_isolation_leads ON leads
    USING (tenant_id = current_setting('app.current_tenant_id', true)::int);
CREATE POLICY tenant_insert_leads ON leads
    FOR INSERT WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true)::int);

-- PROJETOS
CREATE POLICY tenant_isolation_projetos ON projetos
    USING (tenant_id = current_setting('app.current_tenant_id', true)::int);
CREATE POLICY tenant_insert_projetos ON projetos
    FOR INSERT WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true)::int);

-- PLANTAS_GERADAS
CREATE POLICY tenant_isolation_plantas ON plantas_geradas
    USING (tenant_id = current_setting('app.current_tenant_id', true)::int);
CREATE POLICY tenant_insert_plantas ON plantas_geradas
    FOR INSERT WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true)::int);

-- ORCAMENTOS
CREATE POLICY tenant_isolation_orcamentos ON orcamentos
    USING (tenant_id = current_setting('app.current_tenant_id', true)::int);
CREATE POLICY tenant_insert_orcamentos ON orcamentos
    FOR INSERT WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true)::int);

-- N8N_CHAT_HISTORIES
CREATE POLICY tenant_isolation_chat ON n8n_chat_histories
    USING (tenant_id = current_setting('app.current_tenant_id', true)::int);
CREATE POLICY tenant_insert_chat ON n8n_chat_histories
    FOR INSERT WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true)::int);

-- AGENT_LEARNINGS
CREATE POLICY tenant_isolation_learnings ON agent_learnings
    USING (tenant_id = current_setting('app.current_tenant_id', true)::int);
CREATE POLICY tenant_insert_learnings ON agent_learnings
    FOR INSERT WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true)::int);

-- INSTAGRAM_LEADS
CREATE POLICY tenant_isolation_instagram ON instagram_leads
    USING (tenant_id = current_setting('app.current_tenant_id', true)::int);
CREATE POLICY tenant_insert_instagram ON instagram_leads
    FOR INSERT WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true)::int);

-- CREDIT_BALANCES
CREATE POLICY tenant_isolation_balances ON credit_balances
    USING (tenant_id = current_setting('app.current_tenant_id', true)::int);

-- CREDIT_TRANSACTIONS
CREATE POLICY tenant_isolation_transactions ON credit_transactions
    USING (tenant_id = current_setting('app.current_tenant_id', true)::int);
CREATE POLICY tenant_insert_transactions ON credit_transactions
    FOR INSERT WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true)::int);

-- ============================================================
-- 3. Bypass para roles do sistema (n8n, superadmin)
-- O role que cria as tabelas (owner) já tem bypass por default
-- Para o n8n user, criar policy ALL que permite tudo
-- ============================================================

-- Superadmin policy: quando app.current_tenant_id não está definido
-- (para n8n workflows que operam cross-tenant)
-- O "true" no current_setting significa: retorna NULL se não existir (em vez de erro)
-- Se NULL, a policy falha = seguro por default

-- Para workflows n8n que precisam de acesso cross-tenant:
-- SET LOCAL app.current_tenant_id = '0';  -- usar tenant 0 como "superadmin"
-- Ou usar SECURITY DEFINER nas funções SQL (já bypassa RLS)

-- ============================================================
-- 4. GDPR: Soft delete + export
-- ============================================================
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP DEFAULT NULL;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP DEFAULT NULL;
ALTER TABLE projetos ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP DEFAULT NULL;

-- Função: soft delete de tenant (GDPR Art. 17)
CREATE OR REPLACE FUNCTION gdpr_delete_tenant(p_tenant_id INTEGER)
RETURNS TEXT AS $$
DECLARE
    v_nome TEXT;
BEGIN
    SELECT nome_empresa INTO v_nome FROM tenants WHERE id = p_tenant_id;
    IF v_nome IS NULL THEN RETURN 'ERROR_TENANT_NOT_FOUND'; END IF;

    -- Soft delete: marcar como apagado, desactivar
    UPDATE tenants SET deleted_at = NOW(), activo = false,
        email_contacto = 'GDPR_DELETED_' || p_tenant_id,
        telefone = NULL, nif = NULL, whatsapp_number = NULL
    WHERE id = p_tenant_id;

    -- Anonimizar leads (manter estatísticas, apagar PII)
    UPDATE leads SET
        nome = 'Anonimizado', email = NULL, telefone = 'GDPR_DELETED',
        morada = NULL, deleted_at = NOW()
    WHERE tenant_id = p_tenant_id;

    -- Soft delete projectos
    UPDATE projetos SET deleted_at = NOW() WHERE tenant_id = p_tenant_id;

    -- Apagar chat histories (dados pessoais em mensagens)
    DELETE FROM n8n_chat_histories WHERE tenant_id = p_tenant_id;

    RETURN 'OK: ' || v_nome || ' apagado (GDPR)';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função: exportar dados de tenant (GDPR Art. 15 - direito de acesso)
CREATE OR REPLACE FUNCTION gdpr_export_tenant(p_tenant_id INTEGER)
RETURNS JSON AS $$
DECLARE
    v_result JSON;
BEGIN
    SELECT json_build_object(
        'tenant', (SELECT row_to_json(t) FROM tenants t WHERE id = p_tenant_id),
        'leads', (SELECT json_agg(row_to_json(l)) FROM leads l WHERE tenant_id = p_tenant_id),
        'projetos', (SELECT json_agg(row_to_json(p)) FROM projetos p WHERE tenant_id = p_tenant_id),
        'orcamentos', (SELECT json_agg(row_to_json(o)) FROM orcamentos o WHERE tenant_id = p_tenant_id),
        'plantas', (SELECT json_agg(row_to_json(pg)) FROM plantas_geradas pg WHERE tenant_id = p_tenant_id),
        'creditos', (SELECT row_to_json(cb) FROM credit_balances cb WHERE tenant_id = p_tenant_id),
        'transaccoes', (SELECT json_agg(row_to_json(ct)) FROM credit_transactions ct WHERE tenant_id = p_tenant_id),
        'export_date', NOW()
    ) INTO v_result;
    RETURN v_result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- VERIFICAÇÃO
-- ============================================================
SELECT schemaname, tablename, policyname, cmd, qual
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

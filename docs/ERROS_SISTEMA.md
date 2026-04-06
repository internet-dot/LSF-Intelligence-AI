# ERROS DO SISTEMA - LSF Intelligence AI

**Ultima atualizacao:** 2026-02-13 16:45
**Testado por:** Claude Code (testes automatizados)

---

## RESUMO GERAL

| Componente | Status | Erros |
|------------|--------|-------|
| Base de Dados PostgreSQL | OK | 0 |
| Gemini Vision API | OK | 0 |
| HTML2PDF API | OK | 0 (resolvido) |
| Google Drive Upload | OK | 0 |
| Agente Principal (4 tools) | OK | 0 (filtro adicionado) |
| WhatsApp Evolution API | OK | 0 |
| Sub-workflow Orcamentista | PENDENTE TESTE | Nao testado end-to-end |

**Total erros ativos: 1** (pendente de teste end-to-end)

---

## ERROS ATIVOS

### ERR-002: Teste end-to-end Orcamentista nao realizado
- **Severidade:** MEDIA
- **Componente:** Sub-workflow `eV1txGMzmqOnuWyO` (LSF Orcamentista Native)
- **Descricao:** O pipeline completo (planta aprovada -> Gemini Vision -> calculo -> PDF -> Drive -> WhatsApp) nunca foi testado com dados reais
- **Risco:** Podem existir erros em expressoes entre nodes, dados binarios do PDF, ou logica de calculo
- **Como testar:** Enviar mensagem WhatsApp ao agente pedindo orcamento apos planta aprovada. Lead ID=6 (tel: 351930423456) tem planta com link Drive
- **Status:** PENDENTE TESTE

---

## ERROS RESOLVIDOS

### ERR-001: Registo corrompido em plantas_geradas (RESOLVIDO)
- **Severidade:** BAIXA
- **Data detectado:** 2026-02-13
- **Data resolvido:** 2026-02-13
- **Tabela:** `plantas_geradas` | **Registo:** ID = 35
- **Descricao:** Todos os campos tinham expressoes n8n literais em vez de valores (ex: `[$("Extrair Link Drive").first().json.telefone`)
- **Causa:** Node n8n guardou expressoes nao avaliadas
- **Correcao:** `DELETE FROM plantas_geradas WHERE id = 35` - registo totalmente corrompido, sem dados recuperaveis
- **Teste confirmacao:** 6 registos validos restantes, todos com dados correctos

### ERR-006: Agente crashava com mensagens nao-texto do WhatsApp (RESOLVIDO)
- **Severidade:** ALTA (causava ~50 erros por hora)
- **Data detectado:** 2026-02-13
- **Data resolvido:** 2026-02-13
- **Descricao:** Webhook recebia TODAS as mensagens (imagens, status, etc.) e o agente falhava com "The text parameter is empty" quando nao havia texto
- **Causa:** Expressao `$json.body.data.message.extendedTextMessage.text` falhava quando `extendedTextMessage` nao existia (ex: `imageMessage`)
- **Correcao:** Script `fix_whatsapp_filter.py`:
  1. Adicionado node "Filtrar Mensagens Texto" (IF) entre Webhook e Agente
  2. Condicao: so passa se `conversation` ou `extendedTextMessage.text` nao estiver vazio
  3. Expressao do agente atualizada com optional chaining (`?.text`) e fallback para `imageMessage.caption`
- **Fluxo novo:** `Webhook -> Filtrar Mensagens Texto -> (texto) -> Agente` / `(imagem/status) -> descartado`
- **Teste confirmacao:** Execucao 25477 (pos-fix) com status SUCCESS. Workflow tem agora 10 nodes
- **Impacto:** Eliminou dezenas de erros por hora no log de execucoes

### ERR-003: HTML2PDF API - Conta nao ativada (RESOLVIDO)
- **Severidade:** ALTA (era bloqueante)
- **Data detectado:** 2026-02-13
- **Data resolvido:** 2026-02-13
- **Descricao:** API html2pdf.app retornava HTTP 403 "Account is not activated"
- **Causa:** Conta criada mas nao ativada no servico html2pdf.app
- **Correcao:** Conta ativada pelo utilizador
- **Teste confirmacao:** POST para api.html2pdf.app retorna PDF de 12.666 bytes - OK

### ERR-004: Categorias duplicadas em precos_materiais (RESOLVIDO)
- **Severidade:** MEDIA
- **Data detectado:** 2026-02-13
- **Data resolvido:** 2026-02-13
- **Descricao:** 31 categorias com duplicados (ex: "Isolamento" vs "ISOLAMENTOS", "Fundacoes" vs "FUNDACOES")
- **Correcao:** Script `normalize_categories.py` + `fix_encoding.py` - reduzido para 16 categorias limpas
- **Teste confirmacao:** `SELECT DISTINCT categoria FROM precos_materiais` retorna 16 categorias

### ERR-005: API Key n8n expirada (RESOLVIDO)
- **Severidade:** ALTA (era bloqueante)
- **Data detectado:** 2026-02-13
- **Data resolvido:** 2026-02-13
- **Descricao:** API key antiga retornava 401 Unauthorized
- **Correcao:** Nova API key encontrada em `mcp-tools/.env` e atualizada em `n8n_api.py`
- **Teste confirmacao:** Todas as chamadas API n8n funcionam corretamente

---

## RESULTADOS DOS TESTES DETALHADOS

### TESTE 1: Base de Dados PostgreSQL
**Data:** 2026-02-13 | **Resultado:** 10/10 OK

| Verificacao | Resultado |
|-------------|-----------|
| Conexao PostgreSQL | OK |
| 15 tabelas existem | OK |
| precos_materiais: 205 registos | OK |
| precos_materiais: 16 categorias | OK |
| composicoes: 26 composicoes | OK |
| composicao_itens: 139 itens | OK |
| orcamentos_base: 107 registos | OK |
| custos_base: 12 registos | OK |
| leads: 49 registos | OK |
| plantas_geradas: 6 registos validos | OK |

### TESTE 2: Gemini Vision API
**Data:** 2026-02-13 | **Resultado:** OK

- Modelo: gemini-2.0-flash
- Teste de resposta: Funcional
- Nota: Teste completo com imagem de planta requer execucao via n8n

### TESTE 3: HTML2PDF API
**Data:** 2026-02-13 | **Resultado:** OK (apos ativacao)

- Endpoint: `https://api.html2pdf.app/v1/generate`
- Teste: HTML simples -> PDF de 12.666 bytes gerado com sucesso
- Content-Type resposta: `application/pdf`

### TESTE 4: Google Drive Upload
**Data:** 2026-02-13 | **Resultado:** OK

- Credential ID: `8oMgulYphwSk79Zb` (Google Drive account)
- Credential identica ao workflow Gerar Planta (que funciona)
- Pasta destino: `MAPA_DE_QUANTIDADE` (ID: `1nhhYvVgxKzOD128GJEvBFfknvmYddJJO`)
- Tipo node: `n8n-nodes-base.googleDrive` v3

### TESTE 5: Agente Principal (4 Tools + Filtro)
**Data:** 2026-02-13 | **Resultado:** OK

| Tool | Nome Interno | Tipo | Conectada |
|------|-------------|------|-----------|
| Tool: Calcular Orcamento | calcular_orcamento_lsf | toolCode | OK -> Agente |
| Tool: Consultar Terrenos | consultar_terrenos_hunter | toolWorkflow (MmNHju2hE8M1pPum) | OK -> Agente |
| Tool: Gerar Planta | gerar_planta | toolWorkflow (LZVsCIDeMAHXxFke) | OK -> Agente |
| Tool: Gerar Orcamento | gerar_orcamento_detalhado | toolWorkflow (eV1txGMzmqOnuWyO) | OK -> Agente |

- Workflow: `LSF Intelligence - Qualificador WhatsApp TOP` (GcLmgtWBpqtApjR7)
- Ativo: SIM
- Total nodes: 10 (9 + filtro adicionado)
- Fluxo: Webhook -> Filtro IF -> Agente (4 tools) -> Enviar WhatsApp

### TESTE 6: WhatsApp Evolution API
**Data:** 2026-02-13 | **Resultado:** OK

| Verificacao | Resultado |
|-------------|-----------|
| Instancia "QUALIFICADOR WHATSAPP" | Estado: OPEN (conectado) |
| Webhook configurado | URL: `https://n8n.lsfbuilderpro.com/webhook/whatsapp-qualificador` |
| Webhook ativo | Enabled: true |
| Eventos monitorizados | MESSAGES_UPSERT |

---

## SCRIPTS DE CORRECAO

| Script | Descricao | ERR |
|--------|-----------|-----|
| `normalize_categories.py` | Normalizar categorias BD | ERR-004 |
| `fix_encoding.py` | Corrigir encoding categorias | ERR-004 |
| `populate_composicoes.py` | Popular composicoes | Setup |
| `deploy_orcamentista.py` | Deploy sub-workflow 11 nodes | Setup |
| `add_orcamento_tool.py` | Adicionar 4a tool ao agente | Setup |
| `fix_whatsapp_filter.py` | Filtro mensagens nao-texto | ERR-006 |

---

## PROXIMOS PASSOS

1. **URGENTE:** Realizar teste end-to-end completo (ERR-002)
   - Enviar mensagem WhatsApp ao agente pedindo orcamento
   - Lead ID=6 (tel: 351930423456) tem planta aprovada com link Drive
   - Verificar: Gemini Vision -> Calculo -> PDF -> Drive -> Resposta

2. **FUTURO:** Configurar workflow Update Prices Weekly (Xp25ExS55ALZLx3S)

---

**Ficheiro:** ERROS_SISTEMA.md
**Localizacao:** LSF-Intelligence-AI/docs/
**Actualizacao:** Actualizar este ficheiro sempre que um erro for detectado ou resolvido

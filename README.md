# LSF Intelligence AI

Sistema completo de automacao de vendas de casas LSF (Light Steel Frame) com Inteligencia Artificial. Pipeline end-to-end: WhatsApp → Agente IA → Planta 2D → Orcamento PDF → Proposta Licenciamento → Cliente.

## Resumo do Sistema

| Metrica | Valor |
|---------|-------|
| Workflows N8N | 32 (12 activos, 7 principais) |
| Ferramentas do agente | 5 (orcamento, terrenos, planta, mapa quantidades, proposta) |
| Tabelas PostgreSQL | 16 + tabela artigos (CASAS LSF) |
| APIs integradas | 8 |
| Composicoes BD | 34 (todas com caderno encargos) |
| Materiais BD | 230 activos (100% com mao de obra) |
| Leads BD | 49+ |
| Terrenos BD | 68 |
| Artigos blog | 222 (migrados do WordPress) |
| Imagens blog (R2) | 360 (geradas automaticamente) |
| Scripts automacao | 38+ |

---

## Arquitectura do Sistema

```
                    ENTRADA
                       |
        +--------------+--------------+--------------+
        |              |              |              |
    WhatsApp       Blog/SEO       Exit Intent     Estudo Tecnico
    (+351 930      222 artigos    Modal lead       Formulario N8N
     423 456)      14 categorias  capture          7 campos
        |              |              |              |
        |         casaslsf.com   POST /api/leads  POST /api/gerar-estudo
        |              |              |              |
        +--------------+--------------+--------------+
                       |
              Webhook N8N + Filtro Mensagens
                       |
         +-------------+-------------+
         |    AI Agent (GPT-4o)      |
         |  Felipe Cardoso v5.1     |
         |  Postgres Chat Memory    |
         +-------------+-------------+
                       |
    +-----+------+-----+-------+---------+
    |     |      |     |       |         |
  Orc.  Terr.  Planta Orc.   Proposta  Resposta
  Rapido (BD)   2D    Detalhado Licenc.  Texto
    |     |      |     |       |         |
    |     |   Gemini  Gemini   html2pdf  |
    |     |   2.5     Vision   .app      |
    |     |   Flash   2.0     Google     |
    |     |      |   html2pdf  Drive     |
    |     |   Google  .app       |       |
    |     |   Drive  Google      |       |
    |     |      |   Drive       |       |
    +-----+------+-----+-------+---------+
                       |
                  WhatsApp
               (Evolution API)
                       |
                    CLIENTE
                       |
              Follow-up Automatico
              (24h / 48h / 72h)
              Horario: 09-18h Seg-Sex
              Max 3 por lead
```

---

## Estrutura do Projecto

```
LSF-Intelligence-AI/
├── README.md
├── mcp-tools/                                 # Servidor MCP (Model Context Protocol)
│   ├── server.js                              # 5 ferramentas para o agente IA (340 linhas)
│   ├── package.json                           # Dependencies (MCP SDK, pg, dotenv)
│   ├── tools_schema.json                      # Schema das tools MCP
│   └── .env                                   # Credenciais BD + APIs + Cloudflare R2
├── prompts/
│   ├── lsf_agent_system_prompt.json           # System prompt v5.1 (7644 chars)
│   ├── agent_prompt_current.txt               # Versao activa do prompt
│   └── image_gen_template.json                # Template Gemini para plantas 2D
├── workflows/
│   ├── visual_hook_automatico.json            # Workflow visual hook automatico
│   ├── workflow_mapa_quantidades.json         # Workflow mapa de quantidades
│   └── blog_image_generator.json              # Workflow geracao imagens blog
├── scripts/
│   ├── n8n_api.py                             # Modulo base API N8N
│   ├── mapa_quantidades.js                    # Calculo orcamento profissional (499 linhas)
│   ├── import-terrenos.js                     # Importar terrenos JSON → PostgreSQL
│   ├── fix_n8n_workflows.py                   # Fix follow-up loop + agente
│   ├── migrate_seo_fields.py                  # Migrar campos SEO na BD
│   ├── seo_bulk_update.py                     # Bulk update SEO 222 artigos
│   ├── seo_content_enhance.py                 # Otimizar HTML dos artigos
│   ├── generate-blog-images/                  # Gerador automatico de imagens do blog
│   │   ├── bulk.js                            # Processar artigos sem imagem
│   │   ├── lib/
│   │   │   ├── api.js                         # Cliente API artigos
│   │   │   ├── render.js                      # Renderizacao Satori → WebP
│   │   │   └── r2.js                          # Upload Cloudflare R2
│   │   ├── templates/                         # 5 templates por categoria
│   │   │   ├── blueprint.js                   # Template tecnico (construcao LSF)
│   │   │   ├── pricing.js                     # Template precos
│   │   │   ├── materials.js                   # Template materiais
│   │   │   ├── structure.js                   # Template estrutural
│   │   │   └── legal.js                       # Template legal/licenciamento
│   │   └── fonts/                             # Inter Regular + Bold
│   ├── deploy/                                # 18 scripts deploy N8N
│   │   ├── deploy_orcamentista.py             # Pipeline orcamentista (664 linhas)
│   │   ├── deploy_orcamento_v2.py             # Upgrade 9→13 categorias
│   │   ├── deploy_caderno_encargos.py         # Caderno encargos no PDF
│   │   ├── deploy_followup_automatico.py      # Follow-up automatico
│   │   ├── deploy_dashboard_leads.py          # Dashboard leads
│   │   ├── deploy_prompt_merged.py            # Prompt merged
│   │   ├── integrar_proposta_licenciamento.py # Sub-workflow proposta
│   │   ├── integrar_3pdfs.py                  # 3 PDFs integrados
│   │   ├── migrate_to_tools_agent.py          # Migrar para tools agent
│   │   ├── update_precos_dinamicos.py         # Precos dinamicos da BD
│   │   ├── add_drive_sharing.py               # Sharing Google Drive
│   │   └── ...                                # + 7 scripts auxiliares
│   ├── generators/                            # Geradores de PDF
│   │   ├── gen_proposta_licenciamento.py      # Proposta licenciamento PDF
│   │   ├── gen_cronograma_executivo.py        # Cronograma executivo
│   │   ├── gen_cronograma_financeiro.py       # Cronograma financeiro
│   │   ├── gen_preview_final.py               # Preview final PDF
│   │   └── gen_preview_profissional.py        # Preview profissional PDF
│   ├── db/                                    # Scripts base de dados
│   │   ├── add_caderno_encargos.py            # 34 textos tecnicos CYPE
│   │   ├── populate_composicoes.py            # 26 composicoes v1
│   │   ├── populate_composicoes_v2.py         # Completar para 34
│   │   ├── update_mao_obra_lisboa.py          # Precos MO Lisboa (113 itens)
│   │   ├── add_materials_v2.py                # Materiais v2
│   │   ├── normalize_categories.py            # 31→16 categorias
│   │   └── fix_encoding.py                    # Fix encoding BD
│   └── fix/
│       └── fix_whatsapp_filter.py             # Filtro mensagens nao-texto
├── docs/                                      # 12 documentos tecnicos
│   ├── AUDITORIA_SISTEMA_ATUAL.md             # Auditoria completa do sistema
│   ├── SEO_ARCHITECTURE.md                    # Arquitectura SEO completa
│   ├── PLANO_EXECUCAO.md                      # Plano execucao pipeline
│   ├── CONFIGURACAO_WORKFLOW_ATUAL.md         # Config workflow actual
│   ├── PLANO_MIGRACAO_AI_AGENT.md             # Plano migracao agente
│   ├── ERROS_SISTEMA.md                       # Erros e correcoes
│   ├── escopo_projeto_sistema_lsf.md          # Escopo do projecto
│   ├── objetivo_do_projeto.md                 # Objectivos
│   ├── Mapa_de_quantidade.md                  # Regras orcamento LSF
│   ├── hunter_integration.md                  # Integracao Hunter terrenos
│   ├── skill_idealista.md                     # Skill scraping Idealista
│   └── skill_materiais.md                     # Skill precos materiais
├── skills/
│   └── firecrawl_hunter/SKILL.md              # Skill Firecrawl precos PT
├── firecrawll/                                # Dados extraidos Firecrawl
│   ├── tereno_urbano/                         # 9 ficheiros terrenos urbanos
│   └── terreno_com_projeto_aprovado/          # 2 ficheiros terrenos com projecto
├── sql/
│   └── rescue_leads_query.sql                 # Query resgate leads frios
├── assets/                                    # Logos e QR codes
│   ├── logo_obrasnet_png.png
│   ├── logo_obrasnet_b64.txt
│   └── qr_whatsapp.txt
├── public/                                    # Assets publicos
│   └── images/                                # 80+ fotos construcao LSF
├── backups/                                   # 11 backups de workflows
├── extract_wp_posts.py                        # Extrai posts do WordPress SQL dump
├── import_wp_to_api.py                        # Importa posts WP para API
└── recategorize_seo.py                        # Recategoriza artigos com SEO + GSC
```

---

## Workflows N8N - 7 Principais

### 1. Qualificador WhatsApp (Agente Principal)

- **ID:** GcLmgtWBpqtApjR7
- **Status:** ACTIVO | 11 nodes
- **Modelo:** GPT-4o (via n8n LangChain)
- **Prompt:** v5.1 (7644 chars)

```
WhatsApp (Evolution API) → Webhook → Filtro Mensagens → AI Agent (GPT-4o)
    → Tool #1: Calcular Orcamento Rapido (Code inline)
    → Tool #2: Consultar Terrenos (Workflow → MmNHju2hE8M1pPum)
    → Tool #3: Gerar Planta 2D (Workflow → LZVsCIDeMAHXxFke)
    → Tool #4: Mapa de Quantidade (Workflow → eV1txGMzmqOnuWyO)
    → Tool #5: Proposta Licenciamento (Workflow → JLDnddV05BepDVjw)
    → Enviar WhatsApp (Evolution API) + Postgres Chat Memory
```

**Filtro de Mensagens:**
- Filtra `event !== 'messages.upsert'` (ignora receipts/status)
- Filtra `fromMe === true` (evita echo loop)
- Filtra grupos (`@g.us`) e broadcasts
- Filtra mensagens vazias/sem texto

### 2. Follow-up Automatico

- **ID:** EWgbilxrkoE0dszE
- **Status:** ACTIVO | Cron cada 6 horas
- Horario comercial: 09-18h Seg-Sex (Europe/Lisbon)
- Max 3 follow-ups por lead
- 3 tiers: 24h (duvidas) → 48h (opcoes LSF) → 72h (despedida)
- Deduplication por tier

### 3. Gerar Planta LSF (Sub-workflow)

- **ID:** LZVsCIDeMAHXxFke
- **Motor:** Gemini 2.5 Flash
- 20 nodes: Prompt → Gemini API → Extrair Imagem → Logo → Google Drive → WhatsApp

### 4. Orcamentista v3 (Sub-workflow)

- **ID:** eV1txGMzmqOnuWyO
- **Motor:** Gemini 2.0 Flash (Vision) + html2pdf.app
- 21 nodes: Planta → Vision → Precos BD → Calculo (13 categorias) → PDF → Drive

**13 Categorias do Orcamento:**
1. Estaleiro e Preparacao Terreno
2. Fundacoes (sapata corrida + laje)
3. Estrutura LSF - Paredes Exteriores
4. Estrutura LSF - Paredes Interiores
5. Impermeabilizacoes
6. Cobertura
7. Caixilharias e Portas
8. Acabamentos (pavimento + pintura)
9. WC e Cozinha
10. Instalacoes Electricas
11. Instalacoes Hidraulicas
12. Drenagem Aguas Pluviais
13. Telecomunicacoes ITED

### 5. Proposta de Licenciamento (Sub-workflow)

- **ID:** JLDnddV05BepDVjw
- 7 nodes: Lead BD → HTML Proposta → PDF → Google Drive → Partilha
- 13 especialidades obrigatorias
- Valor: 10.000 EUR ate 200m2

### 6. Consultar Terrenos

- **ID:** MmNHju2hE8M1pPum
- 68 terrenos (Sintra 23, Lisboa 20, Oeiras 20, Ericeira 2, Alenquer 2)

### 7. Outros Activos

| ID | Nome | Funcao |
|----|------|--------|
| 7S8tgHoECfUUOMed | Visual Hook Automatico | Envio planta a leads frios |
| Xp25ExS55ALZLx3S | Update Prices Weekly | Actualizacao semanal precos |
| CBaxIWzRVMHXEmka | Hunter Integrado | Integracao hunter terrenos |
| 5qjbijwXTGrvOD5A | Rescue Leads | Resgate de leads frios |
| pQsxBXc6kIDc2VBd | Notify Human Telegram | Notificacoes Telegram |

---

## Ferramentas do Agente (5)

| # | Tool | Descricao |
|---|------|-----------|
| 1 | `calcular_orcamento_lsf` | Estimativa rapida EUR/m2 (Code inline) |
| 2 | `consultar_terrenos` | Pesquisa BD terrenos por regiao e preco |
| 3 | `gerar_planta` | Planta 2D tecnica via Gemini 2.5 Flash |
| 4 | `mapa_de_quantidade` | Orcamento profissional PDF (13 categorias + caderno encargos) |
| 5 | `proposta_licenciamento` | Proposta formal licenciamento PDF (13 especialidades) |

**Fluxo Ideal de Venda:**
```
1. Ola → Perguntar nome
2. Entender o sonho → tipologia, area, localizacao
3. Sem terreno? → consultar_terrenos
4. Tem dados suficientes? → gerar_planta
5. Planta aprovada? → mapa_de_quantidade (orcamento PDF)
6. Quer licenciamento? → proposta_licenciamento
7. Lead quente (>70 pts)? → Sugerir reuniao
```

---

## Servidor MCP (Model Context Protocol)

Servidor em `mcp-tools/server.js` que expoe 5 ferramentas para o agente IA interagir com a base de dados e servicos externos.

**Dependencias:** `@modelcontextprotocol/sdk`, `pg`, `dotenv`

**Ferramentas expostas:**
- Consulta de terrenos (PostgreSQL)
- Calculo de orcamento rapido
- Geracao de planta 2D (Gemini)
- Mapa de quantidade detalhado
- Proposta de licenciamento

---

## Gerador de Imagens do Blog

Pipeline automatica para gerar imagens de destaque para os 222 artigos do blog.

**Localizacao:** `scripts/generate-blog-images/`

**Stack:** Satori (HTML→SVG) + Sharp (SVG→WebP) + AWS S3 SDK (Cloudflare R2)

**Pipeline:**
```
API artigos → Seleccionar template por categoria → Render Satori (1200x630)
    → Converter WebP (Sharp) → Upload Cloudflare R2 → PUT /api/artigos/{id}
```

**5 Templates por categoria:**
| Template | Categorias |
|----------|------------|
| Blueprint | construcao-lsf, casas-modulares |
| Pricing | precos-construcao, credito-habitacao |
| Materials | acabamentos, isolamento, betao |
| Structure | telhados-coberturas, pavilhoes-garagens |
| Legal | terrenos-licencas, remodelacao |

**Storage:** Cloudflare R2 bucket `casaslsf-media` (22.28 MB, 360 objectos)
**URL publica:** `https://media.casaslsf.com/blog/{categoria}/{slug}.webp`

**Comandos:**
```bash
npm run generate    # Gerar imagem para 1 artigo
npm run bulk        # Processar todos os artigos sem imagem
npm run preview     # Pre-visualizar template
```

---

## Importador de Terrenos

Script `scripts/import-terrenos.js` que importa terrenos de ficheiros JSON (Firecrawl/Idealista) para PostgreSQL.

- Deduplicacao por link Idealista
- Suporta 2 formatos: terrenos urbanos + terrenos com projecto aprovado
- Extracao automatica de regiao a partir da localizacao
- Dados fonte em `firecrawll/` (9 urbanos + 2 com projecto)

---

## Base de Dados PostgreSQL

### BD Principal (N8N / Intelligence AI) - 16 tabelas

| Tabela | Rows | Funcao |
|--------|------|--------|
| leads | 49+ | Dados dos leads/clientes |
| conversas | 2746+ | Historico de conversas |
| n8n_chat_memory | 966+ | Memoria do agente |
| precos_materiais | 230 | Materiais com precos (100% com MO) |
| composicao_itens | 175 | Itens das composicoes |
| composicoes | 34 | Composicoes de construcao (com caderno encargos) |
| orcamentos_base | 107 | Orcamentos de referencia |
| terrenos | 68 | Terrenos disponiveis |
| plantas_geradas | 7 | Plantas 2D geradas |
| custos_base | 12 | Custos de referencia |
| stats_diarias | 7 | Estatisticas diarias |

**Materiais (230):** 16 categorias (Acabamentos, AVAC, Caixilharias, Cobertura, Electrica, Estaleiro, Estrutura LSF, Exterior, Fixacoes, Fundacoes, Hidraulica, Impermeabilizacao, Isolamento, Movimentos Terra, Perfis LSF, Revestimentos)

**Composicoes (34):** 3 niveis (Base/Media/Premium) com caderno de encargos tecnico CYPE

### BD CASAS LSF (Website) - tabela artigos

| Campo | Tipo | Descricao |
|-------|------|-----------|
| id | UUID | PK |
| titulo | String | Titulo do artigo |
| slug | String | URL slug (unique) |
| conteudo_html | Text | Conteudo HTML completo |
| categoria | String | Uma das 14 categorias SEO |
| imagem_destaque_url | Text | URL imagem R2 |
| imagem_alt_text | String(255) | Texto alt SEO |
| faq_json | JSON | 4-6 FAQs por artigo |
| search_intent | String(20) | informacional/comercial/transacional |
| meta_title | String(60) | Titulo SEO optimizado |
| meta_description | String(155) | Descricao SEO |
| internal_links_json | JSON | Links internos |
| pillar_slug | String(255) | Slug artigo pilar |
| read_time_minutes | Integer | Tempo leitura calculado |

---

## APIs Integradas (8)

| # | API | Funcao | Estado |
|---|-----|--------|--------|
| 1 | Evolution API | WhatsApp send/receive (texto + imagens) | ACTIVO |
| 2 | OpenAI GPT-4o | Motor AI do agente principal | ACTIVO |
| 3 | Gemini 2.5 Flash | Geracao de plantas 2D | ACTIVO |
| 4 | Gemini 2.0 Flash | Vision API (extrair quantitativos) | ACTIVO |
| 5 | Google Drive API | Upload plantas e PDFs | ACTIVO |
| 6 | html2pdf.app | Conversao HTML para PDF | ACTIVO |
| 7 | Firecrawl SDK | Web scraping terrenos/materiais | ACTIVO |
| 8 | Telegram Bot | Notificacoes para equipa humana | ACTIVO |

---

## Website CASAS LSF (casaslsf.com)

O website e mantido no repositorio separado `CASAS LSF/` (GitHub: `flavianosouza/casas_lsf`), mas o LSF-Intelligence-AI interage directamente com a sua API.

### Stack

| Tecnologia | Funcao |
|------------|--------|
| Next.js 16 | Frontend (App Router, ISR, SSR) |
| Tailwind CSS v4 | Styling |
| FastAPI | Backend API async |
| SQLAlchemy 2.0 | ORM async com asyncpg |
| PostgreSQL | Base de dados |
| EasyPanel | Hosting (auto-deploy GitHub push) |
| Cloudflare R2 | Storage imagens blog |

### URLs

| Servico | URL |
|---------|-----|
| Website | https://casaslsf.com |
| Backend API | https://casas-lsf-backend.dy3pb5.easypanel.host |
| API Docs | https://casas-lsf-backend.dy3pb5.easypanel.host/docs |
| Media (R2) | https://media.casaslsf.com |
| N8N | https://n8n.lsfbuilderpro.com |
| Evolution API | https://evo.lsfbuilderpro.com |

### Paginas (14 estaticas + 222 artigos)

| Pagina | Tipo |
|--------|------|
| `/` | Homepage / Landing |
| `/simulador` | Simulador orcamento (conversao) |
| `/plantas` | Catalogo modelos casas |
| `/custos` | Informacao custos |
| `/metodos` | Metodos construcao |
| `/como-funciona` | Como funciona |
| `/blog` | Listing 222 artigos |
| `/sobre-obrasnet` | Sobre a empresa (E-E-A-T) |
| `/metodologia-construtiva` | Pilar SEO |
| `/processo-construcao-lsf` | Pilar SEO (HowTo schema) |
| `/preco-construcao-lsf-por-m2` | Pilar SEO (top keyword) |
| `/quanto-custa-casa-lsf` | Comercial |
| `/casa-lsf-financiamento` | Pilar SEO |
| `/empresa-construcao-lsf-portugal` | Transacional |

### Componentes Frontend (10)

| Componente | Funcao |
|------------|--------|
| GerarEstudoButton | Formulario estudo tecnico → N8N webhook |
| ExitIntentCapture | Modal exit intent → salva lead BD |
| RelatedArticles | Grid 4 artigos da mesma categoria |
| AuthorSection | Bio autor E-E-A-T + credenciais IMPIC |
| Breadcrumbs | Navegacao breadcrumb acessivel |
| WhatsAppCta | Botao WhatsApp wa.me contextual |
| InlineCta | CTA inline apos 2o paragrafo |
| FaqSection | FAQ accordion details/summary sem JS |
| Footer | Footer 5 colunas com links SEO |
| Navbar | Navegacao principal |

### SEO Implementado

**JSON-LD Schemas (6):**
- Organization + LocalBusiness (layout.tsx)
- Article + BreadcrumbList + FAQPage (blog/[slug])
- HowTo (processo-construcao-lsf)

**Campos SEO por artigo:** faq_json, search_intent, internal_links_json, pillar_slug, read_time_minutes, meta_title, meta_description

**Distribuicao de intencao (222 artigos):** 112 informacional (50.5%) | 72 comercial (32.4%) | 38 transacional (17.1%)

**Middleware:** 15 rotas redirect 301 + 3 blog slug redirects (200K+ impressoes GSC)

### API Endpoints

| Metodo | Endpoint | Funcao |
|--------|----------|--------|
| GET | `/api/artigos/` | Listar artigos (paginado, por categoria) |
| GET | `/api/artigos/{slug}` | Artigo por slug |
| GET | `/api/artigos/slugs` | Todos os slugs (sitemap) |
| GET | `/api/artigos/categorias` | Listar categorias com contagem |
| GET | `/api/artigos/related/{slug}` | Artigos relacionados |
| POST | `/api/artigos/` | Criar artigo |
| PUT | `/api/artigos/{id}` | Atualizar artigo (usado pelo gerador de imagens) |
| POST | `/api/leads/` | Criar lead |
| GET | `/api/leads/` | Listar leads |
| POST | `/api/gerar-estudo` | Gerar estudo tecnico (N8N + lead) |

---

## Migracao WordPress

| Metrica | Valor |
|---------|-------|
| Posts importados | 222 (212 WP + 10 seed) |
| Categorias SEO | 14 optimizadas |
| Redirects 301 | Todos os slugs antigos WP |
| HTML limpo | Fusion Builder shortcodes removidos |
| FAQs geradas | 221/222 artigos |
| HTML optimizado | 127/222 (H1→H2, lazy loading, alt text) |

**14 Categorias:** construcao-lsf, precos-construcao, casas-modulares, credito-habitacao, icf-plastbau, telhados-coberturas, terrenos-licencas, remodelacao, pavilhoes-garagens, dicas-construcao, isolamento-energia, casas-madeira, betao, acabamentos

---

## Assets e Recursos

### Public (80+ imagens)
Fotos de construcao LSF organizadas por categoria: fases de construcao, coberturas, acabamentos exteriores (ETICS), interiores (pladur), equipamentos, projectos 3D.

### Modelos BIM
- Obrasnet MODELO FINAL 2 (.skp, .glb)
- 24 211 BIM 4D (.skp)
- Manuais de fabricacao e montagem (PDF)

### Firecrawl Data
Dados extraidos de terrenos em `firecrawll/`:
- 9 ficheiros terrenos urbanos (Idealista)
- 2 ficheiros terrenos com projecto aprovado

---

## Dados da Empresa

| Campo | Valor |
|-------|-------|
| Denominacao | OBRASNET UNIP LDA |
| NIF | 515 866 989 |
| Alvara IMPIC | 94665 - PAR |
| Sede | R. Abade Faria 18, 1.o Dto - 2725-475 Mem Martins, Sintra |
| Website | www.casaslsf.com |
| Email | orcamento@casaslsf.com |
| Telefone | +351 930 423 456 |

---

**Ultima atualizacao:** 2026-02-18

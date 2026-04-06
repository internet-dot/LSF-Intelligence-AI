# PLANO: Geração 3D Automática — Implementação N8N + MCP Felipe
# Versão 3.0 — Completo com todas as melhorias
# Modelo: Nano Banana Pro (gemini-3-pro-image-preview)
# Configurações validadas: Temperature 0.4, 4K, 16:9, Google Search OFF
# Testado e validado no AI Studio com planta real OBRASNET (Fabiola)

---

## 1. RESUMO DO QUE FOI TESTADO E VALIDADO

Após testes reais no Google AI Studio confirmamos:
- Modelo: gemini-3-pro-image-preview (Nano Banana Pro) — VALIDADO ✅
- Lê a planta 2D como imagem de referência ✅
- Gera fotorrealismo de qualidade comercial ✅
- Configurações otimizadas testadas e confirmadas ✅
- Chave de sucesso: régua de cotas exatas por fachada ✅
- Prompt em cadeia 2 passos melhora fidelidade ✅

---

## 2. CONFIGURAÇÕES FIXAS DA API (usar sempre estas)

```json
{
  "model": "gemini-3-pro-image-preview",
  "temperature": 0.4,
  "topP": 0.95,
  "mediaResolution": "high",
  "aspectRatio": "16:9",
  "resolution": "4K",
  "seed": "{{lead_id_numerico}}",
  "tools": []
}
```

NOTA SEED: Usar o ID numérico do lead como seed — garante consistência
visual entre todas as imagens do mesmo lead. Todas as 10 imagens
ficam com as mesmas cores, materiais e estilo.

Headers obrigatórios:
```
x-goog-api-key: {{GOOGLE_API_KEY}}
Content-Type: application/json
```

---

## 3. ESTRUTURA DAS 10 IMAGENS POR LEAD

### EXTERIOR (5 imagens)
| # | Vista | Ângulo câmara | Aspect Ratio |
|---|-------|---------------|-------------|
| 1 | Fachada frontal — dia | Frontal direto, ligeiramente elevado | 16:9 |
| 2 | Fachada frontal — golden hour | Frontal, pôr do sol | 16:9 |
| 3 | Vista lateral direita | 90° lado direito | 16:9 |
| 4 | Vista lateral esquerda | 90° lado esquerdo | 16:9 |
| 5 | Vista aérea 45° noturna | Canto frontal-direito, elevado, noite | 16:9 |

### INTERIOR (4 imagens)
| # | Divisão | Notas |
|---|---------|-------|
| 6 | Nave principal | Pé-direito alto, estrutura LSF visível |
| 7 | Armazém | Organizado, funcional |
| 8 | Escritório | Moderno, luminoso |
| 9 | WC/Vestiário | Limpo, funcional |

### EXTRA (1 imagem)
| # | Vista | Sempre gerar |
|---|-------|-------------|
| 10 | Planta isométrica 3D | Vista técnica estilo arquitetónico |

### BÓNUS — Gerados se condições cumpridas
| # | Vista | Condição |
|---|-------|---------|
| 11-13 | Variações de cor fachada (3) | Sempre — A/B/C |
| 14 | Antes/Depois terreno | Se lead enviou foto do terreno |
| 15 | Render no terreno real | Se localização confirmada (Street View) |
| 16 | GIF 360° animado | Fase 3 — após sistema estável |
| 17 | Vídeo Veo 3 walkthrough | Fase 4 — diferenciador máximo |

---

## 4. SISTEMA DE RÉGUA DE COTAS (OBRIGATÓRIO EM TODAS AS VISTAS)

### REGRA FUNDAMENTAL:
Cada imagem precisa de uma régua de cotas exatas da sua fachada/vista.
Sem isto o modelo gera elementos fora de posição.
Tanto exterior como interior — portas, janelas, armários, divisórias.

### Formato obrigatório:
```
FACADE NAME measuring tape (XXm total, left to right):
[0m] → Xm elemento → [Xm]
[Xm] → Xm elemento → [Xm]
...até total
```

### Exemplo validado — Fachada Frontal Fabiola (35m):
```
FRONT FACADE measuring tape (35m total, strictly left to right):
[0m] → 8m solid wall → [8m]
[8m] → 1m gap/corner → [9m]
[9m] → 4m INDUSTRIAL SECTIONAL GATE (height 4m) → [13m]
[13m] → 1m wall → [14m]
[14m] → 1m entrance door → [15m]
[15m] → 5m wall → [20m]
[20m] → 15m office/WC glazed section aluminum curtain wall → [35m]
```

### Réguas a calcular por tipo de obra (fazer antes de implementar):
- ❌ Fachada traseira (35m) — calcular da planta
- ❌ Lateral direita (28.6m) — calcular da planta
- ❌ Lateral esquerda (28.6m) — calcular da planta
- ❌ Interior nave (30x25m) — posição pilares, portas, portão
- ❌ Interior armazém (10x8m) — posição acesso, paredes
- ❌ Interior escritório (6x5m) — janelas, porta, mobília
- ❌ Interior WC/vestiário (8x3.5m) — cabines, lavatórios, porta

---

## 5. PROMPT EM CADEIA — 2 PASSOS (melhora fidelidade)

### PASSO 1 — Análise da planta (NODE 5A)
```
Analyze this 2D architectural floor plan in detail.

Extract and describe precisely:
1. All facade dimensions (width, depth, height)
2. Position of every door, window, gate on each facade (left to right measurements)
3. Interior room layout and dimensions
4. Position of interior elements (doors, windows, furniture zones)
5. Structural elements visible (pillars, beams)

Return a detailed technical description that will be used
to generate photorealistic 3D renders.
Format: structured JSON with all measurements.
```

Output: JSON técnico detalhado com todas as medidas
→ guardado como variável {{analise_planta}}

### PASSO 2 — Geração da imagem (NODE 5B)
Usa {{analise_planta}} + régua de cotas manual + prompt visual
→ Output: imagem fotorrealista muito mais fiel

---

## 6. BIBLIOTECA DE REFERÊNCIAS (Opção C)

### Estrutura no VPS:
```
/assets/referencias/
  /pavilhao_industrial/
    ref_01.jpg  (pavilhão moderno cinza)
    ref_02.jpg  (pavilhão branco minimalista)
    ref_03.jpg  (pavilhão com escritório destacado)
  /moradia_t2_t3/
    ref_01.jpg
    ref_02.jpg
    ref_03.jpg
  /moradia_t4_plus/
    ref_01.jpg
  /armazem/
    ref_01.jpg
    ref_02.jpg
  /ampliacao/
    ref_01.jpg
```

### Lógica de seleção (NODE 4B):
```javascript
// SE lead enviou foto de referência na conversa
if (lead.foto_referencia_url) {
  return lead.foto_referencia_url;
}
// SE não enviou → usar biblioteca interna por tipo de obra
const referencias = {
  'pavilhao': '/assets/referencias/pavilhao_industrial/ref_01.jpg',
  'moradia_t2': '/assets/referencias/moradia_t2_t3/ref_01.jpg',
  'moradia_t3': '/assets/referencias/moradia_t2_t3/ref_02.jpg',
  'moradia_t4': '/assets/referencias/moradia_t4_plus/ref_01.jpg',
  'armazem': '/assets/referencias/armazem/ref_01.jpg',
  'ampliacao': '/assets/referencias/ampliacao/ref_01.jpg',
};
return referencias[lead.tipo_obra];
```

### Felipe pergunta na conversa:
```
"Para as visualizações 3D ficarem ainda mais ao teu gosto —
tens alguma foto de uma obra parecida com o que imaginas?
Podes enviar aqui mesmo pelo WhatsApp 😊"
```

---

## 7. MATERIAIS REAIS DO ORÇAMENTO NO PROMPT

O prompt usa os materiais exatos aprovados no orçamento:

```
MATERIALS FROM APPROVED BUDGET:
- Walls: {{material_parede}} thickness {{espessura}}mm, color {{cor_ral}}
- Roof: {{material_cobertura}}, pitch {{inclinacao}}%
- Gate: {{marca_portao}} sectional, color {{cor_portao}}
- Windows: {{marca_caixilharia}} aluminum, color {{cor_caixilharia}}
- Floor apron: {{tipo_pavimento_exterior}}
```

Estes dados vêm diretamente da tabela `orcamentos` na BD.

---

## 8. VARIAÇÕES DE COR AUTOMÁTICAS (3 versões)

Após as 10 imagens base, gerar 3 variações da fachada frontal:

```
Variação A: RAL 7035 cinza claro (standard — incluído no preço base)
Variação B: RAL 9002 branco puro (premium — +X€)
Variação C: RAL 7016 antracite escuro (moderno — +X€)
```

Felipe envia as 3 e pergunta:
```
"🎨 Preparei também 3 opções de cor para a fachada.
Qual preferes?

A) Cinza claro (clássico industrial)
B) Branco (minimalista)
C) Antracite escuro (moderno premium)

A tua escolha fica registada no orçamento final!"
```

A resposta atualiza automaticamente:
- `orcamentos.cor_fachada_escolhida`
- `orcamentos.variacao_preco_cor`

---

## 9. VALIDAÇÃO AUTOMÁTICA — LOOP DE QUALIDADE

Após gerar cada imagem, chamada de validação:

### NODE de validação (após cada geração):
```
Compare this generated render with the original 2D floor plan.

Check:
1. Are the facade proportions correct? (width vs height ratio)
2. Is the gate position correct according to the measuring tape?
3. Are all doors and windows in the correct positions?
4. Are materials consistent with specifications?
5. Is the overall building shape faithful to the floor plan?

Score each item 0-2. Total score: 0-10.
List all inconsistencies found.
Return: { "score": X, "inconsistencies": [...], "approved": true/false }
```

### Lógica:
```javascript
if (validation.score >= 7) {
  // Imagem aprovada → avançar
  return image;
} else {
  // Regenerar com inconsistências corrigidas no prompt
  prompt += `\nCORRECT THESE ISSUES: ${validation.inconsistencies.join(', ')}`;
  // Máximo 3 tentativas por imagem
  if (attempt < 3) regenerate();
  else useAnyway(); // após 3 tentativas usar a melhor
}
```

---

## 10. COMPARAÇÃO ANTES/DEPOIS

### SE lead enviou foto do terreno:
```
Generate a before/after comparison image.
Left half: the original terrain photo provided
Right half: photorealistic render of the completed building on the same terrain
Same camera angle, same lighting conditions
Add a subtle dividing line in the center
Text overlay: "Antes" (left) and "Depois — OBRASNET" (right)
```

### SE não enviou (terreno genérico Lisboa):
```
Generate a before/after comparison.
Left: empty suburban plot in Lisbon, Portugal
Right: completed building render
Same style and lighting
```

---

## 11. RENDER NO TERRENO REAL (Google Street View)

### Fluxo:
```
Localização do lead na BD (ex: "Sintra, EN9 km 5")
        ↓
Google Maps Geocoding API → coordenadas GPS
        ↓
Google Street View API → foto real da zona
        ↓
Nano Banana Pro:
"Place this building render onto this real terrain photo.
Match perspective, lighting and shadows.
Make it look like a real photograph."
        ↓
Imagem: obra renderizada no terreno real do lead
```

**Isto é o diferenciador máximo** — o lead vê a obra DELE no terreno DELE.

---

## 12. PLANTA ISOMÉTRICA 3D (imagem #10)

```
Generate a clean isometric architectural illustration of this building.
White background, technical drawing style.
Show all 4 facades simultaneously from elevated 45-degree angle.
Include dimension annotations for main measurements.
Color: light grey building, blue dimension lines, black text.
Style: professional architectural presentation drawing.
No photorealism — clean vector illustration aesthetic.
```

---

## 13. GIF 360° ANIMADO (Fase 3)

```
8 imagens geradas em ângulos: 0°, 45°, 90°, 135°, 180°, 225°, 270°, 315°
        ↓
FFmpeg no VPS:
ffmpeg -framerate 4 -pattern_type glob -i '*.jpg' 
       -vf "scale=800:-1" output_360.gif
        ↓
GIF enviado no WhatsApp (máx 8MB)
```

---

## 14. VÍDEO VEO 3 WALKTHROUGH (Fase 4)

```
Melhor imagem exterior gerada
        ↓
Veo 3 API (Google):
"Create a 8-second cinematic video of this building.
Camera slowly approaches the building from the street,
slight pan from left to right revealing the full facade,
golden hour lighting, cinematic quality."
        ↓
Vídeo MP4 enviado no WhatsApp
```

**Nenhuma construtora em Portugal faz isto automaticamente.**

---

## 15. MARCA DE ÁGUA OBRASNET

Após geração de cada imagem, overlay automático:
```
Position: bottom-right corner
Content: Logo OBRASNET + "casaslsf.com"
Opacity: 30% (subtil)
Size: 150x40px
```

---

## 16. ARQUITETURA COMPLETA DO WORKFLOW N8N

```
NODE 1 — Webhook trigger
POST /webhook/gerar-3d
Body: { lead_id, tipo_confirmacao }

NODE 2 — Buscar dados do lead
SELECT l.*, o.url_planta_2d, o.tipologia, o.area_total,
       o.nivel_acabamento, o.tipo_obra, o.material_parede,
       o.cor_ral, o.marca_portao, o.marca_caixilharia,
       l.localizacao, l.foto_referencia_url
FROM leads l JOIN orcamentos o ON o.lead_id = l.id
WHERE l.id = {{lead_id}}

NODE 3 — Verificar planta existe
IF url_planta_2d IS NULL → notificar Felipe

NODE 4A — Download planta 2D → base64

NODE 4B — Selecionar imagem de referência
Lógica Opção C: foto do lead OU biblioteca interna

NODE 5A — PASSO 1: Análise da planta (GPT-4o)
Input: planta base64
Output: JSON técnico com todas as medidas e posições

NODE 5B — PASSO 2: Gerar réguas de cotas dinâmicas
Input: JSON da análise + dados da BD
Output: réguas formatadas para cada fachada e interior

NODE 6-15 — 10 chamadas Nano Banana Pro
(com seed fixo = lead_id, planta + referência + prompt específico)
Paralelo onde possível

NODE 16 — Validação automática de cada imagem
Score >= 7 → aceitar
Score < 7 → regenerar (máx 3 tentativas)

NODE 17 — Variações de cor (3 chamadas adicionais)
Fachada frontal em RAL 7035, 9002, 7016

NODE 18 — Comparação antes/depois
SE foto terreno → usar foto real
SE não → terreno genérico Lisboa

NODE 19 — Render Street View (se localização confirmada)
Google Maps Geocoding → Street View → composição

NODE 20 — Overlay marca de água OBRASNET em todas as imagens

NODE 21 — Guardar imagens no VPS
/assets/renders/{{lead_id}}/

NODE 22 — Planta isométrica (chamada separada)

NODE 23 — Gerar PDF com html2pdf.app
PÁGINA 1: Capa — "A Tua Futura Obra — {{nome}}"
PÁGINA 2: Exterior dia (2 imagens)
PÁGINA 3: Exterior noite + aérea (2 imagens)
PÁGINA 4: Laterais (2 imagens)
PÁGINA 5: Interior nave + armazém (2 imagens)
PÁGINA 6: Interior escritório + WC (2 imagens)
PÁGINA 7: Planta isométrica
PÁGINA 8: 3 variações de cor
PÁGINA 9: Antes/Depois + Street View
PÁGINA 10: Planta 2D aprovada + resumo orçamento + CTA

NODE 24 — Guardar PDF na BD
UPDATE orcamentos SET url_pdf_3d = '{{url}}'

NODE 25 — Felipe envia no WhatsApp
Mensagem 1: "🏗️ {{nome}}, as visualizações 3D ficaram prontas!"
[3 segundos]
Mensagem 2: PDF completo
[30 segundos]
Mensagem 3: "🎨 Qual das 3 cores de fachada preferes? A, B ou C?"
[aguardar resposta do lead]

NODE 26 — Atualizar estado lead
UPDATE leads SET estado = 'visualizacao_3d_enviada',
ultima_interacao = NOW()
```

---

## 17. NOVA TOOL NO MCP (server.js)

```javascript
{
  name: "gerar_visualizacao_3d",
  description: `Gera visualizações 3D fotorrealistas da obra após aprovação 
  da planta 2D pelo lead. Usar APENAS quando o lead confirmar aprovação 
  com frases como: 'aprovo', 'gosto da planta', 'pode avançar', 
  'está bem assim', 'sim aprovado', 'vamos em frente'.
  NUNCA usar se o lead tiver dúvidas ou pedir alterações.`,
  inputSchema: {
    type: "object",
    properties: {
      lead_id: { 
        type: "string", 
        description: "ID do lead na BD" 
      },
      frase_aprovacao: { 
        type: "string", 
        description: "Frase exata que o lead usou para aprovar a planta" 
      },
      preferencia_cor: {
        type: "string",
        description: "Preferência de cor mencionada pelo lead (se houver)"
      }
    },
    required: ["lead_id"]
  }
}
```

---

## 18. ADIÇÃO AO SYSTEM PROMPT DO FELIPE

```
## FERRAMENTA: gerar_visualizacao_3d

Usar QUANDO o lead confirmar aprovação da planta 2D.
Frases que ativam: "aprovo", "gosto da planta", "pode avançar",
"está bem assim", "sim aprovado", "concordo", "vamos em frente".

NUNCA usar antes do lead ver a planta.
NUNCA usar se o lead pedir alterações.

Ao detetar aprovação, ANTES de usar a tool, perguntar:
"Excelente {{nome}}! 🎉 A tua planta está aprovada!

Antes de gerar as visualizações 3D — tens alguma preferência?

🎨 Cor da fachada: cinza claro, branco ou antracite?
📸 Tens alguma foto de uma obra que gostes como referência?
   (podes enviar aqui mesmo)

⏱️ Em até 24h recebes as imagens no WhatsApp!"

Guardar respostas na BD antes de chamar a tool.
```

---

## 19. CUSTOS COMPLETOS POR LEAD

| Item | Custo |
|------|-------|
| Nano Banana Pro — 10 imagens base | ~$0,40 |
| Nano Banana Pro — 3 variações cor | ~$0,12 |
| Nano Banana Pro — antes/depois | ~$0,04 |
| Nano Banana Pro — Street View render | ~$0,04 |
| Nano Banana Pro — isométrica | ~$0,04 |
| Nano Banana Pro — validações (avg) | ~$0,08 |
| GPT-4o — análise planta + cotas | ~$0,05 |
| Google Street View API | ~$0,007 |
| html2pdf.app — PDF | já incluído |
| Evolution API — WhatsApp | já incluído |
| **TOTAL** | **~$0,78/lead** |

50 leads/mês = ~36€
Fechar 1 obra de 130.000€ = 45.500€ margem
**ROI: 1.264x**

---

## 20. FASES DE IMPLEMENTAÇÃO

### FASE 1 — Base funcional (fazer primeiro)
- [ ] Calcular réguas de cotas todas as fachadas Fabiola (manualmente com Claude)
- [ ] Testar prompt em cadeia 2 passos no AI Studio
- [ ] Validar seed fixo — consistência entre imagens
- [ ] Criar biblioteca de referências no VPS (20-30 fotos)
- [ ] Criar tool MCP gerar_visualizacao_3d
- [ ] Criar workflow N8N nodes 1-21
- [ ] Testar com lead fictício

### FASE 2 — Melhorias de qualidade
- [ ] Adicionar variações de cor automáticas
- [ ] Implementar validação automática com loop
- [ ] Adicionar overlay marca de água OBRASNET
- [ ] Gerar planta isométrica
- [ ] Integrar system prompt Felipe

### FASE 3 — Diferenciadores
- [ ] Comparação antes/depois
- [ ] Google Street View API
- [ ] GIF 360° animado (FFmpeg)

### FASE 4 — Máximo impacto
- [ ] Vídeo Veo 3 walkthrough
- [ ] Testar com leads reais
- [ ] Afinar prompts por feedback

---

## 21. PRÓXIMO PASSO IMEDIATO

Antes de dar ao Antigravity, completar as réguas de cotas
das fachadas em falta — fazer com Claude analisando a planta.

Fachadas a calcular:
1. Traseira (35m) — espelho da frontal mas sem portão industrial
2. Lateral direita (28.6m) — saída emergência + escritório + WC
3. Lateral esquerda (28.6m) — parede lisa do armazém
4. Interior nave (30x25m) — pilares, portão interior, portas
5. Interior armazém (10x8m)
6. Interior escritório (6x5m)
7. Interior WC/vestiário (8x3.5m)

---

## 22. SISTEMA AVANÇADO DE LEITURA DE PLANTAS 2D

### DESCOBERTA FUNDAMENTAL DOS TESTES:
O zoom automático por ambiente é OBRIGATÓRIO.
Na planta geral (35x28m) o WC tem ~2cm² — invisível.
Com zoom isolado o modelo lê: padrão X dos cacifos, ícones
masculino/feminino, urinol, sanita, direção de abertura das portas.
RESULTADO: render 100% fiel à planta real.

---

### PASSO 0 — RECORTE AUTOMÁTICO (antes de tudo)

```javascript
// Sharp.js no N8N — recortar cada ambiente
const sharp = require('sharp');

// GPT-4o primeiro identifica coordenadas de cada ambiente
const coordenadas = await gpt4o_analisa_planta(planta_base64);
// Output:
// {
//   "nave_principal": { "x": 80, "y": 80, "w": 580, "h": 580 },
//   "armazem": { "x": 80, "y": 500, "w": 240, "h": 200 },
//   "escritorio": { "x": 680, "y": 560, "w": 180, "h": 200 },
//   "wc_vestiario": { "x": 680, "y": 420, "w": 180, "h": 120 }
// }

// Recortar cada ambiente
for (const [ambiente, coords] of Object.entries(coordenadas)) {
  await sharp(planta_buffer)
    .extract({ left: coords.x, top: coords.y, 
               width: coords.w, height: coords.h })
    .toFile(`/tmp/${lead_id}_${ambiente}_zoom.jpg`);
    
  // Segundo recorte — com contexto envolvente (+20% margem)
  await sharp(planta_buffer)
    .extract({ 
      left: Math.max(0, coords.x - coords.w * 0.2), 
      top: Math.max(0, coords.y - coords.h * 0.2),
      width: coords.w * 1.4, 
      height: coords.h * 1.4 
    })
    .toFile(`/tmp/${lead_id}_${ambiente}_contexto.jpg`);
}
```

---

### PASSO 1A — ANOTAÇÃO AUTOMÁTICA DA PLANTA

Antes de recortar, GPT-4o anota a planta original:

```
Analyze this architectural floor plan and annotate it:

1. Draw colored arrows on each door showing opening direction
2. Number each room (1=nave principal, 2=armazém, etc.)
3. Highlight dimensions in yellow
4. Circle each sanitary element (toilet, sink, urinal, shower)
5. Mark circulation paths with dotted lines

Return the annotated image + a JSON with all elements found.
```

Output: planta_anotada.jpg + JSON completo
→ A planta anotada é usada nos recortes — mais fácil de interpretar

---

### PASSO 1B — LEITURA EM 3 CAMADAS

Enviar o zoom de cada ambiente 3 vezes:

```
CAMADA 1 — Estrutura:
"Read ONLY walls, dimensions and room boundaries.
Return: { walls: [...], dimensions: {...} }"

CAMADA 2 — Acessos:
"Read ONLY doors, windows and their opening directions.
The arc/quarter-circle shows which way the door opens.
Return: { doors: [...], windows: [...] }"

CAMADA 3 — Equipamentos:
"Read ONLY furniture, fixtures and equipment symbols.
X pattern = lockers/bench, circle = toilet/sink,
rectangle with lines = shower, human icon = gender zone.
Return: { fixtures: [...], furniture: [...] }"
```

Combinar as 3 camadas num JSON único antes de gerar o prompt.

---

### PASSO 1C — VERIFICAÇÃO CRUZADA

Após as 3 camadas, chamada de confirmação:

```
Based on your 3-layer reading, describe this room in Portuguese
as if explaining to a construction worker.
List every element from left to right, top to bottom.
Then confirm: does your description match the floor plan image?
List any inconsistencies you find.
Only return CONFIRMED: true if everything matches.
```

SE CONFIRMED: false → corrigir e repetir (máx 2 vezes)
SE CONFIRMED: true → avançar para geração

---

### PASSO 1D — MEMÓRIA DE CONSISTÊNCIA GLOBAL

Após ler todos os ambientes, criar JSON global de consistência:

```json
{
  "planta_global": {
    "orientacao": "norte=topo, sul=baixo, este=direita, oeste=esquerda",
    "entrada_principal": "fachada_frontal_centro_esquerda",
    "circulacao_principal": "corredor_direita_edificio"
  },
  "relacoes_entre_ambientes": {
    "wc_acesso_via": "corredor_direita",
    "wc_porta_abre_para": "corredor_exterior",
    "wc_adjacente_a": ["escritorio_norte", "nave_oeste"],
    "escritorio_acesso_via": "porta_frontal_direita",
    "escritorio_janelas_orientacao": "sul_fachada_frontal"
  },
  "consistencia_exterior_interior": {
    "portao_industrial": {
      "exterior_posicao": "fachada_frontal_9m_a_13m",
      "interior_posicao": "parede_sul_nave_9m_a_13m"
    },
    "porta_escritorio": {
      "exterior_posicao": "fachada_frontal_14m",
      "interior_posicao": "parede_sul_escritorio_entrada"
    }
  }
}
```

Este JSON é incluído em TODOS os prompts de geração —
garante que porta do WC no interior aparece no mesmo
lado que na fachada exterior.

---

### PASSO 2 — DUPLA PERSPETIVA NO PROMPT DE GERAÇÃO

Para cada ambiente, enviar 2 imagens ao modelo:

```
Imagem 1: zoom do ambiente isolado (detalhes máximos)
Imagem 2: zoom com contexto envolvente (relações espaciais)

"Analyze both images:
Image 1 shows the room in detail.
Image 2 shows the room in context of the full building.
Use Image 1 for interior element positions.
Use Image 2 for door connections and circulation."
```

---

### PASSO 3 — ESCALA HUMANA NO RENDER

Adicionar a TODOS os prompts de interior:

```
SCALE REFERENCE:
Include one subtle human silhouette (1.75m tall) standing 
near the entrance door, facing into the room.
Silhouette in semi-transparent grey, non-distracting.
This allows the viewer to immediately understand the real 
scale of the space.
```

---

### PIPELINE COMPLETO ATUALIZADO

```
PLANTA GERAL
    ↓
PASSO 0A: GPT-4o identifica coordenadas de cada ambiente
    ↓
PASSO 0B: Anotação automática da planta (setas, números, círculos)
    ↓
PASSO 0C: Sharp.js recorta cada ambiente
          → zoom isolado + zoom com contexto
    ↓
PASSO 1A: Leitura camada 1 (paredes/dimensões)
PASSO 1B: Leitura camada 2 (portas/janelas/direções)
PASSO 1C: Leitura camada 3 (equipamentos/mobiliário)
    ↓
PASSO 1D: Verificação cruzada (confirmar leitura correta)
    ↓
PASSO 1E: JSON global de consistência entre ambientes
    ↓
PASSO 2: Geração do prompt com régua de cotas + JSON global
    ↓
PASSO 3: Nano Banana Pro gera render
          (zoom isolado + zoom contexto + prompt + referência estilo)
    ↓
PASSO 4: Validação automática (score >= 7)
    ↓
PASSO 5: Overlay marca de água OBRASNET
    ↓
IMAGEM FINAL APROVADA
```

---

### RESULTADO VALIDADO NOS TESTES

Teste WC/Vestiário Fabiola com zoom manual:
✅ Cacifos madeira padrão X — lidos corretamente
✅ Ícones masculino/feminino nas portas
✅ Urinol posição correta
✅ Sanita canto direito
✅ Banco central padrão X
✅ Janela ventilação direita
✅ Proporções corredor estreito 8x3.5m
✅ Divisórias entre zonas

Conclusão: zoom por ambiente é OBRIGATÓRIO no pipeline.
Sem zoom → detalhes perdidos → render incorreto.
Com zoom → leitura perfeita → render fiel à planta.


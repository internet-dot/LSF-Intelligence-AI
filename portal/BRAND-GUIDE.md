# LSF Builder Pro — Brand Guideline Completo

**Versao:** 1.0 | **Data:** 2026-04-06
**Stack alvo:** Next.js 15 + Tailwind CSS 3.4 + lucide-react

---

## Indice

1. [Identidade e Posicionamento](#1-identidade-e-posicionamento)
2. [Paleta de Cores](#2-paleta-de-cores)
3. [Tipografia](#3-tipografia)
4. [Espacamento](#4-espacamento)
5. [Sombras e Elevacao](#5-sombras-e-elevacao)
6. [Border Radius](#6-border-radius)
7. [Iconografia](#7-iconografia)
8. [Imagens e Ilustracoes](#8-imagens-e-ilustracoes)
9. [Tom de Voz](#9-tom-de-voz)
10. [Componentes Base](#10-componentes-base)
11. [Configuracao Tailwind Completa](#11-configuracao-tailwind-completa)
12. [CSS Variables Globais](#12-css-variables-globais)

---

## 1. Identidade e Posicionamento

### Essencia da marca

**LSF Builder Pro** e uma plataforma de inteligencia artificial para construtores de casas em Light Steel Frame (LSF) em Portugal. E a unica plataforma B2B dedicada a este segmento — nao tem concorrentes directos.

| Atributo | Descricao |
|----------|-----------|
| **Categoria** | B2B SaaS — Construcao LSF |
| **Publico** | Construtores LSF portugueses, PMEs |
| **Proposta** | IA que qualifica leads, gera orcamentos e planta arquitectonica |
| **Posicionamento** | Ferramenta profissional, nao produto de consumo |
| **Diferenciador** | Unico no mercado. Conhecimento LSF profundo embebido na IA |

### Personalidade da marca

```
Profissional  ████████████░  Casual
Tecnologico   ████████████░  Artesanal
Confiavel     ████████████░  Arrojado
Acessivel     █████████░░░░  Especializado
Directo       ████████████░  Diplomatico
```

A marca deve comunicar: "sabemos mais sobre LSF do que qualquer outro software — e fazemos o trabalho pesado por ti."

### Nome, logotipo e uso

- **Nome completo:** LSF Builder Pro
- **Abreviatura aceite:** LBP (uso interno apenas)
- **Subproduto IA:** Felipe (o agente de IA — nunca "bot" ou "chatbot")
- **Dominios:** lsfbuilderpro.com (landing) / app.lsfbuilderpro.com (portal)

Regras de uso do nome:
- Sempre "LSF Builder Pro" em titulos e primeiras referencias
- Nunca "LSF builder pro" (minusculas) ou "LSFBuilderPro" (sem espacos)
- O Felipe e sempre referido pelo nome proprio, nunca como "assistente virtual" em contextos de marketing

---

## 2. Paleta de Cores

### Racional de escolha

A cor base existente `#2E75B6` e um azul corporativo solido que comunica confianca e tecnologia. O sistema de design expande esta base com:

- **Steel Blue** (primary) — o azul ja existente, refinado para uma rampa de 11 tons
- **Slate** (neutral) — cinzas frios que harmonizam com o azul, mais modernos que cinzas quentes
- **Amber** (accent) — contraste energetico para CTAs secundarios, badges de plano, alertas
- **Emerald** (success) — aprovacoes, saldo positivo, estado activo
- **Red** (error/danger) — erros, consumo de creditos, alertas criticos

### 2.1 Primary — Steel Blue

Baseado em `#2E75B6`. Toda a escala e calculada para manter o hue 210 com variacao de luminosidade consistente.

| Token | Hex | Uso |
|-------|-----|-----|
| `brand-50` | `#EFF6FF` | Fundos de estado hover, badges leves |
| `brand-100` | `#DBEAFE` | Backgrounds de seccoes destacadas |
| `brand-200` | `#BFDBFE` | Bordas de cards seleccionados |
| `brand-300` | `#93C5FD` | Icones secundarios, elementos decorativos |
| `brand-400` | `#60A5FA` | Links hover, estados intermedios |
| `brand-500` | `#2E75B6` | CTA primario, sidebar activo, logo |
| `brand-600` | `#1D5D96` | Hover do botao primario |
| `brand-700` | `#1A4F82` | Texto sobre fundo claro (links) |
| `brand-800` | `#1E3A5F` | Texto escuro sobre brand-100 |
| `brand-900` | `#1E2D45` | Titulos em fundos muito claros |
| `brand-950` | `#0F1A2A` | Quase preto azulado |

### 2.2 Neutrals — Slate

Cinzas com subtom frio (hue 215) que harmonizam com o Steel Blue.

| Token | Hex | Uso |
|-------|-----|-----|
| `slate-50` | `#F8FAFC` | Background da app (body/main) |
| `slate-100` | `#F1F5F9` | Cards backgrounds, table headers |
| `slate-200` | `#E2E8F0` | Bordas padrao, divisores |
| `slate-300` | `#CBD5E1` | Bordas de inputs no estado normal |
| `slate-400` | `#94A3B8` | Placeholders, texto desactivado |
| `slate-500` | `#64748B` | Texto secundario, labels |
| `slate-600` | `#475569` | Texto de suporte, subtitulos |
| `slate-700` | `#334155` | Texto de corpo principal |
| `slate-800` | `#1E293B` | Titulos, texto de destaque |
| `slate-900` | `#0F172A` | Titulos principais |
| `slate-950` | `#020617` | Texto maxima enfase |

### 2.3 Accent — Amber

Usado com moderacao para destacar planos, badges de desconto, CTAs de upsell.

| Token | Hex | Uso |
|-------|-----|-----|
| `amber-50` | `#FFFBEB` | Background de avisos leves |
| `amber-100` | `#FEF3C7` | Badge "Mais popular" |
| `amber-400` | `#FBBF24` | Icone de aviso |
| `amber-500` | `#F59E0B` | Badge de desconto, tag "Pro" |
| `amber-600` | `#D97706` | Texto sobre amber-50 |
| `amber-700` | `#B45309` | Hover de elementos amber |

### 2.4 Success — Emerald

| Token | Hex | Uso |
|-------|-----|-----|
| `emerald-50` | `#ECFDF5` | Background de alertas de sucesso |
| `emerald-100` | `#D1FAE5` | Badge "activo", "aprovado" |
| `emerald-500` | `#10B981` | Icone de sucesso, creditos positivos |
| `emerald-600` | `#059669` | Texto de sucesso sobre emerald-50 |
| `emerald-700` | `#047857` | Hover de elementos emerald |

### 2.5 Error/Danger — Red

| Token | Hex | Uso |
|-------|-----|-----|
| `red-50` | `#FEF2F2` | Background de alertas de erro |
| `red-100` | `#FEE2E2` | Badge "inactivo", "erro" |
| `red-500` | `#EF4444` | Icone de erro, creditos negativos |
| `red-600` | `#DC2626` | Texto de erro sobre red-50 |
| `red-700` | `#B91C1C` | Hover de elementos red |

### 2.6 Cores especiais do sistema

| Nome | Hex | Uso |
|------|-----|-----|
| `white` | `#FFFFFF` | Surface de cards, modais, sidebar |
| `surface` | `#F8FAFC` | Background principal da app |
| `border-default` | `#E2E8F0` | Bordas de cards, inputs |
| `border-strong` | `#CBD5E1` | Bordas de separacao de seccoes |

### 2.7 Combinacoes aprovadas

```
CTA primario:       bg-brand-500  text-white   hover:bg-brand-600
CTA secundario:     bg-white      text-brand-600  border-brand-200  hover:bg-brand-50
CTA destructive:    bg-red-600    text-white   hover:bg-red-700
Link:               text-brand-600  hover:text-brand-700  underline
Badge success:      bg-emerald-100  text-emerald-700
Badge warning:      bg-amber-100    text-amber-700
Badge error:        bg-red-100      text-red-700
Badge info:         bg-brand-100    text-brand-700
Sidebar activo:     bg-brand-50     text-brand-600
Header card:        bg-brand-500    text-white
```

### 2.8 Ratio de contraste WCAG 2.1

| Combinacao | Ratio | Nivel |
|------------|-------|-------|
| `brand-500` sobre branco | 4.6:1 | AA |
| `brand-700` sobre branco | 7.1:1 | AAA |
| Branco sobre `brand-500` | 4.6:1 | AA |
| `slate-700` sobre branco | 8.4:1 | AAA |
| `slate-500` sobre branco | 4.7:1 | AA |

---

## 3. Tipografia

### 3.1 Font pairing

**Heading: Inter**
**Body: Inter**

Inter e usada tanto para headings como para body. E uma fonte de sistema moderna, com excelente legibilidade em ecras de alta densidade, suporte completo para Portugues (acentos, cedilha), e zero custo de carregamento quando usada via `next/font` (sem Google Fonts externos = sem GDPR headaches).

```
Racional: Inter e a escolha standard para SaaS modernos (Linear, Vercel, Stripe, Notion).
Para um produto B2B tecnico como o LSF Builder Pro, consistencia e legibilidade
vencem sobre expressividade tipografica. Nao ha necessidade de uma display font separada.
```

### 3.2 Escala tipografica

Baseada em `1rem = 16px` com ratio 1.25 (Major Third).

| Token | Size | Line Height | Weight | Uso |
|-------|------|-------------|--------|-----|
| `text-xs` | 12px / 0.75rem | 16px / 1rem | 400/500 | Labels de tabela, badges, meta |
| `text-sm` | 14px / 0.875rem | 20px / 1.25rem | 400/500 | Corpo secundario, inputs, nav |
| `text-base` | 16px / 1rem | 24px / 1.5rem | 400 | Corpo principal |
| `text-lg` | 18px / 1.125rem | 28px / 1.75rem | 500/600 | Sub-titulos de seccao |
| `text-xl` | 20px / 1.25rem | 28px / 1.75rem | 600 | Titulos de card |
| `text-2xl` | 24px / 1.5rem | 32px / 2rem | 700 | Titulos de pagina |
| `text-3xl` | 30px / 1.875rem | 36px / 2.25rem | 700 | KPIs numericos grandes |
| `text-4xl` | 36px / 2.25rem | 40px / 2.5rem | 700/800 | Saldo de creditos, hero |
| `text-5xl` | 48px / 3rem | 52px / 3.25rem | 800 | Landing page hero |

### 3.3 Peso das fontes (font-weight)

| Token | Weight | Uso |
|-------|--------|-----|
| `font-normal` | 400 | Texto de corpo, descricoes |
| `font-medium` | 500 | Labels, nav items, sub-titulos |
| `font-semibold` | 600 | Botoes, headings de card, badges |
| `font-bold` | 700 | Titulos de pagina, KPIs |
| `font-extrabold` | 800 | Landing page, valores numericos grandes |

### 3.4 Implementacao Next.js (next/font)

Adicionar em `src/app/layout.tsx`:

```tsx
import { Inter } from 'next/font/google'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

// No body:
<body className={`${inter.variable} font-sans antialiased`}>
```

Adicionar em `tailwind.config.js`:

```js
fontFamily: {
  sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
}
```

### 3.5 Regras tipograficas

- Titulos de pagina (`h1`/`h2`): `text-2xl font-bold text-slate-900`
- Titulos de card/seccao: `text-lg font-semibold text-slate-800`
- Sub-titulos: `text-sm font-medium text-slate-600`
- Corpo: `text-sm text-slate-700` (o portal e denso, `text-sm` e o padrao)
- Meta/labels: `text-xs text-slate-500`
- KPIs numericos: `text-3xl font-bold text-slate-900` ou `text-4xl font-bold text-white` (sobre brand-500)
- Links inline: `text-brand-600 hover:text-brand-700 underline underline-offset-2`

---

## 4. Espacamento

### 4.1 Base unit: 4px

Toda a grelha de espacamento e multiplo de 4px. O Tailwind usa esta escala por defeito.

| Token | px | rem | Uso tipico |
|-------|-----|-----|-----------|
| `space-0.5` | 2px | 0.125rem | Micro-ajustes |
| `space-1` | 4px | 0.25rem | Espacamento minimo entre elementos inline |
| `space-1.5` | 6px | 0.375rem | Padding de badges pequenos |
| `space-2` | 8px | 0.5rem | Gap entre icone e texto em botoes |
| `space-3` | 12px | 0.75rem | Padding de botoes pequenos, nav items |
| `space-4` | 16px | 1rem | Padding interno de inputs, gap de grids |
| `space-5` | 20px | 1.25rem | Espacamento entre elementos de formulario |
| `space-6` | 24px | 1.5rem | Padding de cards (`p-6`), seccoes |
| `space-8` | 32px | 2rem | Margin entre seccoes de pagina |
| `space-10` | 40px | 2.5rem | Espacamento entre blocos maiores |
| `space-12` | 48px | 3rem | Padding de seccoes de landing |
| `space-16` | 64px | 4rem | Separacao de seccoes principais |
| `space-20` | 80px | 5rem | Secoes hero |
| `space-24` | 96px | 6rem | Padding top/bottom de paginas de landing |

### 4.2 Grelha de layout

```
Portal (app.lsfbuilderpro.com):
  Sidebar: 256px fixo (w-64)
  Main content: fluid, max-width 1280px
  Content padding: p-8 (32px)
  Card gap: gap-4 (16px) ou gap-6 (24px)
  Grid KPIs: grid-cols-4 em desktop, grid-cols-2 em tablet, grid-cols-1 em mobile

Landing (lsfbuilderpro.com):
  Container: max-w-7xl mx-auto px-4 sm:px-6 lg:px-8
  Seccoes: py-16 lg:py-24
  Hero: py-20 lg:py-32
```

### 4.3 Regras de padding interno de componentes

| Componente | Padding |
|-----------|---------|
| Card padrao | `p-6` |
| Card compacto | `p-4` |
| Botao padrao | `px-4 py-2.5` |
| Botao grande | `px-6 py-3` |
| Input | `px-4 py-2.5` ou `px-4 py-3` |
| Badge | `px-2 py-0.5` ou `px-2.5 py-1` |
| Table cell | `px-4 py-3` |
| Table header | `px-4 py-3` |
| Sidebar nav item | `px-3 py-2.5` |
| Modal | `p-6` |

---

## 5. Sombras e Elevacao

### 5.1 Sistema de elevacao

O sistema usa 5 niveis de elevacao. O estilo e sutil — evitar sombras dramaticas que parecem desactualizadas.

| Nivel | Token Tailwind | CSS | Uso |
|-------|---------------|-----|-----|
| 0 — Flat | `shadow-none` | nenhuma | Fundo da app, sidebar |
| 1 — Raised | `shadow-sm` | `0 1px 2px rgba(15,23,42,0.06)` | Cards padrao, inputs focados |
| 2 — Floating | `shadow-md` | `0 4px 6px rgba(15,23,42,0.07), 0 2px 4px rgba(15,23,42,0.06)` | Dropdowns, tooltips |
| 3 — Overlay | `shadow-lg` | `0 10px 15px rgba(15,23,42,0.08), 0 4px 6px rgba(15,23,42,0.05)` | Modais, paineis laterais |
| 4 — Modal | `shadow-xl` | `0 20px 25px rgba(15,23,42,0.10), 0 8px 10px rgba(15,23,42,0.06)` | Modais de confirmacao, popovers |

### 5.2 Sombra de foco (focus ring)

Para acessibilidade, TODOS os elementos interactivos devem ter um focus ring visivel.

```css
/* Padrao para botoes e links */
focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2

/* Para inputs */
focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent
```

### 5.3 Hover states com sombra

```
Card com hover: hover:shadow-md transition-shadow duration-200
Botao com hover: hover:shadow-sm (apenas em CTAs primarios)
```

---

## 6. Border Radius

### 6.1 Escala

| Token | px | Uso |
|-------|-----|-----|
| `rounded-sm` | 4px | Badges muito pequenos, tags inline |
| `rounded` | 6px | Inputs, selects, elementos de tabela |
| `rounded-md` | 8px | Botoes padrao, tabs, chips |
| `rounded-lg` | 12px | Cards compactos, alerts, dropdowns |
| `rounded-xl` | 16px | Cards principais, modais, paineis |
| `rounded-2xl` | 20px | Cards de landing page, hero cards |
| `rounded-full` | 9999px | Avatares, badges circulares, toggles |

### 6.2 Regras de aplicacao

```
Cards do portal:          rounded-xl
Cards da landing page:    rounded-2xl
Botoes:                   rounded-md  (consistente em toda a app)
Inputs:                   rounded-lg
Badges/pills:             rounded-full
Tabs (segmented):         rounded-lg (container) + rounded-md (item activo)
Modais:                   rounded-2xl
Sidebar:                  square (sem radius — ocupa full height)
Avatares:                 rounded-full
Notificacoes toast:       rounded-xl
```

---

## 7. Iconografia

### 7.1 Biblioteca recomendada: Lucide React

O projeto ja tem `lucide-react` instalado. Manter esta biblioteca como unica fonte de icones.

```
Motivo: Lucide e o sucessor oficial do Feather Icons. Tem:
- 1400+ icones consistentes
- Estilo outline por defeito (moderno, nao conflitua com o estilo da app)
- Tree-shakeable (zero overhead de bundle)
- Suporte TypeScript nativo
- Stroke-width configuravel
```

**NAO usar:** Material Icons, Font Awesome, Heroicons (mistura de estilos), emojis como icones.

### 7.2 Tamanhos de icones

| Contexto | Size class | px |
|---------|-----------|-----|
| Icones de nav (sidebar) | `size-5` | 20px |
| Icones em botoes | `size-4` | 16px |
| Icones de acoes de tabela | `size-4` | 16px |
| Icones em KPI cards | `size-6` | 24px |
| Icones de estado vazio | `size-12` | 48px |
| Icones de hero/ilustracao | `size-16` a `size-24` | 64-96px |

### 7.3 Stroke width

```
Padrao: strokeWidth={1.5}    <- mais leve, mais moderno
Enfase: strokeWidth={2}      <- para icones de estado (error, success, warning)
```

### 7.4 Icones mapeados por seccao

| Seccao | Icone Lucide |
|--------|-------------|
| Dashboard | `LayoutDashboard` |
| Creditos/Saldo | `Coins` ou `CreditCard` |
| Leads | `Users` |
| Configuracao | `Settings2` |
| WhatsApp | `MessageCircle` |
| IA / Felipe | `Bot` ou `Sparkles` |
| Orcamento | `FileText` |
| Planta | `Building2` |
| Sucesso | `CheckCircle2` |
| Erro | `XCircle` |
| Aviso | `AlertTriangle` |
| Info | `Info` |
| Adicionar | `Plus` |
| Editar | `Pencil` |
| Eliminar | `Trash2` |
| Download | `Download` |
| Upload | `Upload` |
| Sair/Logout | `LogOut` |
| Notificacoes | `Bell` |
| Pesquisa | `Search` |
| Filtros | `SlidersHorizontal` |
| Exportar | `FileDown` |
| Copiar | `Copy` |
| Link/URL | `Link2` |
| Email | `Mail` |
| Telefone | `Phone` |
| Empresa | `Building` |
| NIF | `Hash` |

---

## 8. Imagens e Ilustracoes

### 8.1 Filosofia visual

O LSF Builder Pro e uma ferramenta profissional. O visual deve comunicar **precisao e competencia**, nao criatividade artistica. Isto significa:

- Fotografias reais > ilustracoes abstratas
- Screenshots reais do produto > mockups artisticos
- Dados e numeros reais > copy vago

### 8.2 Fotografias

**Temas aprovados:**
- Obras LSF em construcao (estrutura metalica visivel)
- Arquitetos/engenheiros a trabalhar com plantas
- Casas LSF acabadas (exteriores limpos, modernos)
- Construtores em obra com EPI correcto
- Reunioes de equipa profissionais

**Temas a evitar:**
- Stock photos genericas de "businessmen shaking hands"
- Imagens de beton/tijolo (produto diferente)
- Ambientes de escritorio genericos sem contexto de construcao
- Pessoas excessivamente sorridentes (parece fake)

**Estilo de edicao:**
- Temperatura de cor: neutral a ligeiramente fria (complementa o Steel Blue)
- Contraste: normal (nao HDR excessivo)
- Saturacao: moderada
- Tratamento: natural, nao filtros

**Dimensoes padrao:**
```
Hero section:        1920x1080px (ratio 16:9)
Seccao de produto:   800x600px (ratio 4:3)
Testimonial avatar:  96x96px (circular)
OG Image:            1200x630px
Favicon:             32x32px, 180x180px (apple touch)
```

### 8.3 Ilustracoes

Quando fotografias nao sao apropriadas (ex: estados vazios, onboarding, erro 404), usar ilustracoes minimalistas no estilo **line art** com a paleta de cores da marca.

**Caracteristicas:**
- Stroke: 1.5-2px, cor `brand-300` ou `slate-300`
- Fill: `brand-50` ou `slate-50` (muito leve)
- Sem gradientes complexos
- Personagens: silhuetas simples, nao cartoon infantil

**Estados especificos:**
- Empty state (sem leads): ilustracao de pessoa com lista vazia
- Empty state (sem creditos): ilustracao de cartao/moeda
- Erro 404: construcao inacabada (on-brand)
- Onboarding: checklist com checkmarks

### 8.4 Screenshots e demos

Para marketing e documentacao, screenshots do portal devem:
- Usar dados realistas (nomes/telefones ficticios mas plausíveis)
- Ter viewport de 1440px de largura
- Ser apresentados em moldura de browser (dispositivo Mac/Windows)
- Nunca expor dados reais de clientes

---

## 9. Tom de Voz

### 9.1 Principios gerais

**Directo.** Os construtores sao profissionais ocupados. Nao desperdicar palavras.

**Tecnico mas acessivel.** Usar terminologia de construcao correcta (LSF, BOM, orçamento, tipologia) mas explicar conceitos menos obvios.

**Confiante sem ser arrogante.** "O Felipe analisa o lead e gera o orcamento" nao "A nossa revolucionaria IA powered by..."

**Portugues europeu.** Sempre. Nao brasileiro.

### 9.2 Voz do produto (UI copy)

| Contexto | Correcto | Evitar |
|---------|---------|--------|
| CTA principal | "Comecar gratis" | "Start free trial" / "Experimentar agora!" |
| Botao de compra | "Comprar creditos" | "Adicionar fundos" / "Top up" |
| Estado vazio | "Ainda nao tem leads. O Felipe comeca a qualificar assim que configurar o WhatsApp." | "Nao ha nada aqui." |
| Erro generico | "Algo correu mal. Tente novamente ou contacte o suporte." | "Ops! Erro 500" |
| Sucesso | "Creditos adicionados." | "Parabens! Creditos adicionados com sucesso!" |
| Loading | "A carregar..." | "Loading..." / "Por favor aguarde..." |
| Campo obrigatorio | "Email e obrigatorio" | "Este campo e obrigatorio" |

### 9.3 Hierarquia de informacao em UI

```
1. O que isto faz?         <- titulo claro, 3-5 palavras
2. Porque me interessa?    <- subtitulo ou descricao, 1-2 frases
3. Como avancar?           <- CTA unico e claro
```

### 9.4 Tom do Felipe (agente IA)

O Felipe e o produto central. O seu tom no WhatsApp e:
- Profissional mas acessivel (nao robotico)
- Usa linguagem de construtor (m2, tipologia, vao, LSF)
- Responde de forma concisa, nao em paredes de texto
- Nao usa emojis excessivos (maximo 1-2 por mensagem, situacionais)
- Nao diz "Olha", "Ei", "Super" (demasiado informal)
- Diz "Bom dia", "Com certeza", "Deixe-me verificar"

### 9.5 Copy para acoes destrutivas

Sempre usar linguagem clara e reversibilidade quando possivel:

```
Eliminar lead:    "Eliminar lead permanentemente?"
                  Botao: "Sim, eliminar" (vermelho) + "Cancelar" (cinzento)
                  Nota: "Esta accao nao pode ser desfeita."

Cancelar plano:   "Tem a certeza que quer cancelar?"
                  Subtexto: "Perde acesso ao Felipe no final do periodo actual."
```

### 9.6 Microcopy de formularios

```
Labels:     Curtos, sem dois pontos ("Email" nao "Email:")
Placeholders: Exemplos reais ("empresa@email.com" nao "Introduza o seu email")
Ajuda:      Uma frase, abaixo do input, texto-xs text-slate-500
Erro:       Especifico ("Email invalido" nao "Campo invalido")
Sucesso:    Confirmacao clara ("Codigo enviado para {email}")
```

---

## 10. Componentes Base

### 10.1 Botoes

```tsx
// Primario
<button className="inline-flex items-center gap-2 px-4 py-2.5 bg-brand-500 text-white text-sm font-semibold rounded-md hover:bg-brand-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed">
  Comprar creditos
</button>

// Secundario (outline)
<button className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-brand-600 text-sm font-semibold rounded-md border border-brand-200 hover:bg-brand-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2">
  Ver historico
</button>

// Ghost (sem border)
<button className="inline-flex items-center gap-2 px-4 py-2.5 text-slate-600 text-sm font-medium rounded-md hover:bg-slate-100 hover:text-slate-900 transition-colors">
  Cancelar
</button>

// Destructive
<button className="inline-flex items-center gap-2 px-4 py-2.5 bg-red-600 text-white text-sm font-semibold rounded-md hover:bg-red-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2">
  Eliminar
</button>

// Grande (landing page)
<button className="inline-flex items-center gap-2 px-6 py-3 bg-brand-500 text-white text-base font-semibold rounded-md hover:bg-brand-600 transition-colors shadow-sm">
  Comecar gratis
</button>
```

### 10.2 Cards

```tsx
// Card padrao
<div className="bg-white rounded-xl border border-slate-200 p-6">
  ...
</div>

// Card com hover (clicavel)
<div className="bg-white rounded-xl border border-slate-200 p-6 hover:border-brand-200 hover:shadow-md transition-all cursor-pointer">
  ...
</div>

// Card KPI
<div className="bg-white rounded-xl border border-slate-100 p-6">
  <p className="text-sm text-slate-500 font-medium">{label}</p>
  <p className="text-3xl font-bold text-slate-900 mt-1">{value}</p>
  {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
</div>

// Card de destaque (brand)
<div className="bg-brand-500 rounded-xl p-6 text-white">
  ...
</div>

// Card de plano com badge "Popular"
<div className="relative bg-white rounded-xl border-2 border-brand-500 p-6">
  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
    Mais popular
  </span>
  ...
</div>
```

### 10.3 Badges e Pills

```tsx
// Status badges
<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
  Activo
</span>
<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
  Inactivo
</span>
<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
  Pendente
</span>
<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-brand-100 text-brand-700">
  Pro
</span>
<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
  Trial
</span>
```

### 10.4 Inputs

```tsx
// Input padrao
<div>
  <label className="block text-sm font-medium text-slate-700 mb-1.5">
    Email
  </label>
  <input
    type="email"
    placeholder="empresa@email.com"
    className="w-full px-4 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-colors"
  />
  <p className="mt-1.5 text-xs text-slate-500">Texto de ajuda aqui</p>
</div>

// Input com erro
<input className="w-full px-4 py-2.5 text-sm text-slate-900 bg-white border border-red-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent" />
<p className="mt-1.5 text-xs text-red-600">Mensagem de erro aqui</p>
```

### 10.5 Tabelas

```tsx
<div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
  <table className="w-full text-sm">
    <thead>
      <tr className="bg-slate-50 border-b border-slate-200">
        <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
          Coluna
        </th>
      </tr>
    </thead>
    <tbody className="divide-y divide-slate-100">
      <tr className="hover:bg-slate-50 transition-colors">
        <td className="px-4 py-3 text-slate-700">Valor</td>
      </tr>
    </tbody>
  </table>
</div>
```

### 10.6 Alerts / Notificacoes inline

```tsx
// Info
<div className="flex gap-3 p-4 bg-brand-50 border border-brand-200 rounded-lg">
  <Info className="size-4 text-brand-500 flex-shrink-0 mt-0.5" />
  <p className="text-sm text-brand-700">Mensagem informativa.</p>
</div>

// Sucesso
<div className="flex gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
  <CheckCircle2 className="size-4 text-emerald-500 flex-shrink-0 mt-0.5" />
  <p className="text-sm text-emerald-700">Operacao concluida com sucesso.</p>
</div>

// Aviso
<div className="flex gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg">
  <AlertTriangle className="size-4 text-amber-500 flex-shrink-0 mt-0.5" />
  <p className="text-sm text-amber-700">Atencao a este ponto.</p>
</div>

// Erro
<div className="flex gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
  <XCircle className="size-4 text-red-500 flex-shrink-0 mt-0.5" />
  <p className="text-sm text-red-700">Algo correu mal.</p>
</div>
```

---

## 11. Configuracao Tailwind Completa

Substituir o conteudo de `portal/tailwind.config.js`:

```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      // ─── CORES ───────────────────────────────────────────────
      colors: {
        // Primary — Steel Blue (baseado em #2E75B6)
        brand: {
          50:  '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          300: '#93C5FD',
          400: '#60A5FA',
          500: '#2E75B6', // cor original — CTA, sidebar activo, logo
          600: '#1D5D96', // hover do primario
          700: '#1A4F82', // links sobre fundo claro
          800: '#1E3A5F', // texto sobre brand-100
          900: '#1E2D45', // titulos em contextos de marca
          950: '#0F1A2A', // quase preto azulado
        },
        // Neutrals — Slate (cinzas frios, harmonizam com Steel Blue)
        // Nota: Tailwind ja inclui 'slate' por defeito — nao e necessario re-declarar.
        // Esta seccao e apenas documentacao. Usar as classes 'slate-*' directamente.

        // Surface colors
        surface: '#F8FAFC',
      },

      // ─── TIPOGRAFIA ──────────────────────────────────────────
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },

      // ─── SOMBRAS ─────────────────────────────────────────────
      boxShadow: {
        // Override das sombras padrao Tailwind com versoes mais subtis e azuladas
        sm:  '0 1px 2px rgba(15, 23, 42, 0.06)',
        DEFAULT: '0 1px 3px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.05)',
        md:  '0 4px 6px rgba(15, 23, 42, 0.07), 0 2px 4px rgba(15, 23, 42, 0.06)',
        lg:  '0 10px 15px rgba(15, 23, 42, 0.08), 0 4px 6px rgba(15, 23, 42, 0.05)',
        xl:  '0 20px 25px rgba(15, 23, 42, 0.10), 0 8px 10px rgba(15, 23, 42, 0.06)',
        '2xl': '0 25px 50px rgba(15, 23, 42, 0.12)',
        // Focus ring (usado em componentes interactivos)
        'focus-brand': '0 0 0 3px rgba(46, 117, 182, 0.25)',
        'focus-red':   '0 0 0 3px rgba(239, 68, 68, 0.25)',
        // Card com hover
        'card-hover': '0 4px 12px rgba(46, 117, 182, 0.12)',
      },

      // ─── BORDER RADIUS ───────────────────────────────────────
      borderRadius: {
        // Manter a escala Tailwind padrao — documentada na seccao 6
        // Valores personalizados so se necessario
      },

      // ─── ANIMACOES ───────────────────────────────────────────
      transitionDuration: {
        DEFAULT: '150ms',
      },
      transitionTimingFunction: {
        DEFAULT: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      animation: {
        'fade-in':    'fadeIn 0.2s ease-out',
        'slide-up':   'slideUp 0.2s ease-out',
        'slide-down': 'slideDown 0.2s ease-out',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          from: { opacity: '0', transform: 'translateY(-8px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
```

---

## 12. CSS Variables Globais

Substituir o conteudo de `portal/src/app/globals.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* ─── CSS CUSTOM PROPERTIES (Design Tokens) ─────────────────────────────── */

@layer base {
  :root {
    /* === CORES PRIMARY === */
    --color-brand-50:  #EFF6FF;
    --color-brand-100: #DBEAFE;
    --color-brand-200: #BFDBFE;
    --color-brand-300: #93C5FD;
    --color-brand-400: #60A5FA;
    --color-brand-500: #2E75B6;  /* cor principal */
    --color-brand-600: #1D5D96;
    --color-brand-700: #1A4F82;
    --color-brand-800: #1E3A5F;
    --color-brand-900: #1E2D45;
    --color-brand-950: #0F1A2A;

    /* === CORES NEUTRALS (Slate) === */
    --color-neutral-50:  #F8FAFC;
    --color-neutral-100: #F1F5F9;
    --color-neutral-200: #E2E8F0;
    --color-neutral-300: #CBD5E1;
    --color-neutral-400: #94A3B8;
    --color-neutral-500: #64748B;
    --color-neutral-600: #475569;
    --color-neutral-700: #334155;
    --color-neutral-800: #1E293B;
    --color-neutral-900: #0F172A;
    --color-neutral-950: #020617;

    /* === CORES SEMANTICAS === */
    --color-success:        #10B981;  /* emerald-500 */
    --color-success-light:  #D1FAE5;  /* emerald-100 */
    --color-success-dark:   #059669;  /* emerald-600 */

    --color-warning:        #F59E0B;  /* amber-500 */
    --color-warning-light:  #FEF3C7;  /* amber-100 */
    --color-warning-dark:   #D97706;  /* amber-600 */

    --color-error:          #EF4444;  /* red-500 */
    --color-error-light:    #FEE2E2;  /* red-100 */
    --color-error-dark:     #DC2626;  /* red-600 */

    --color-info:           #2E75B6;  /* brand-500 */
    --color-info-light:     #DBEAFE;  /* brand-100 */
    --color-info-dark:      #1D5D96;  /* brand-600 */

    /* === SURFACES === */
    --color-surface:        #F8FAFC;  /* background da app */
    --color-surface-card:   #FFFFFF;  /* cards e paineis */
    --color-surface-raised: #FFFFFF;  /* elementos elevados */

    /* === BORDAS === */
    --color-border-default: #E2E8F0;  /* slate-200 */
    --color-border-strong:  #CBD5E1;  /* slate-300 */
    --color-border-brand:   #BFDBFE;  /* brand-200 */

    /* === TEXTO === */
    --color-text-primary:   #0F172A;  /* slate-900 */
    --color-text-secondary: #475569;  /* slate-600 */
    --color-text-muted:     #64748B;  /* slate-500 */
    --color-text-disabled:  #94A3B8;  /* slate-400 */
    --color-text-inverse:   #FFFFFF;

    /* === ESPACAMENTO (4px base) === */
    --space-1:   4px;
    --space-2:   8px;
    --space-3:   12px;
    --space-4:   16px;
    --space-5:   20px;
    --space-6:   24px;
    --space-8:   32px;
    --space-10:  40px;
    --space-12:  48px;
    --space-16:  64px;

    /* === TIPOGRAFIA === */
    --font-sans: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;

    --text-xs:   0.75rem;    /* 12px */
    --text-sm:   0.875rem;   /* 14px */
    --text-base: 1rem;       /* 16px */
    --text-lg:   1.125rem;   /* 18px */
    --text-xl:   1.25rem;    /* 20px */
    --text-2xl:  1.5rem;     /* 24px */
    --text-3xl:  1.875rem;   /* 30px */
    --text-4xl:  2.25rem;    /* 36px */
    --text-5xl:  3rem;       /* 48px */

    /* === BORDER RADIUS === */
    --radius-sm:   4px;
    --radius:      6px;
    --radius-md:   8px;
    --radius-lg:   12px;
    --radius-xl:   16px;
    --radius-2xl:  20px;
    --radius-full: 9999px;

    /* === SOMBRAS === */
    --shadow-sm:  0 1px 2px rgba(15, 23, 42, 0.06);
    --shadow-md:  0 4px 6px rgba(15, 23, 42, 0.07), 0 2px 4px rgba(15, 23, 42, 0.06);
    --shadow-lg:  0 10px 15px rgba(15, 23, 42, 0.08), 0 4px 6px rgba(15, 23, 42, 0.05);
    --shadow-xl:  0 20px 25px rgba(15, 23, 42, 0.10), 0 8px 10px rgba(15, 23, 42, 0.06);
    --shadow-focus-brand: 0 0 0 3px rgba(46, 117, 182, 0.25);
    --shadow-card-hover:  0 4px 12px rgba(46, 117, 182, 0.12);

    /* === TRANSICOES === */
    --transition-fast:   100ms ease;
    --transition-base:   150ms ease;
    --transition-slow:   250ms ease;

    /* === LAYOUT === */
    --sidebar-width:   256px;   /* w-64 */
    --content-max-w:   1280px;  /* max-w-7xl */
    --content-padding: 32px;    /* p-8 */
  }
}

/* ─── RESET E BASE ───────────────────────────────────────────────────────── */

@layer base {
  * {
    box-sizing: border-box;
  }

  html {
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    text-rendering: optimizeLegibility;
  }

  body {
    font-family: var(--font-sans);
    font-size: var(--text-sm);
    color: var(--color-text-secondary);
    background-color: var(--color-surface);
    line-height: 1.5;
  }

  h1, h2, h3, h4, h5, h6 {
    color: var(--color-text-primary);
    font-weight: 700;
    line-height: 1.25;
  }

  /* Focus visible apenas para navegacao por teclado */
  :focus:not(:focus-visible) {
    outline: none;
  }

  :focus-visible {
    outline: 2px solid var(--color-brand-500);
    outline-offset: 2px;
  }

  /* Scrollbar customizada (Webkit) */
  ::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }

  ::-webkit-scrollbar-track {
    background: var(--color-neutral-100);
  }

  ::-webkit-scrollbar-thumb {
    background: var(--color-neutral-300);
    border-radius: var(--radius-full);
  }

  ::-webkit-scrollbar-thumb:hover {
    background: var(--color-neutral-400);
  }

  /* Seleccao de texto */
  ::selection {
    background-color: var(--color-brand-100);
    color: var(--color-brand-800);
  }
}

/* ─── UTILITARIOS DE COMPONENTES ─────────────────────────────────────────── */

@layer components {
  /* Card padrao */
  .card {
    @apply bg-white rounded-xl border border-slate-200 p-6;
  }

  /* Card clicavel */
  .card-interactive {
    @apply bg-white rounded-xl border border-slate-200 p-6 hover:border-brand-200 hover:shadow-md transition-all cursor-pointer;
  }

  /* Botao primario */
  .btn-primary {
    @apply inline-flex items-center gap-2 px-4 py-2.5 bg-brand-500 text-white text-sm font-semibold rounded-md hover:bg-brand-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed;
  }

  /* Botao secundario */
  .btn-secondary {
    @apply inline-flex items-center gap-2 px-4 py-2.5 bg-white text-brand-600 text-sm font-semibold rounded-md border border-brand-200 hover:bg-brand-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed;
  }

  /* Botao ghost */
  .btn-ghost {
    @apply inline-flex items-center gap-2 px-4 py-2.5 text-slate-600 text-sm font-medium rounded-md hover:bg-slate-100 hover:text-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2;
  }

  /* Botao destructive */
  .btn-danger {
    @apply inline-flex items-center gap-2 px-4 py-2.5 bg-red-600 text-white text-sm font-semibold rounded-md hover:bg-red-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed;
  }

  /* Input padrao */
  .input {
    @apply w-full px-4 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-colors;
  }

  /* Input com erro */
  .input-error {
    @apply w-full px-4 py-2.5 text-sm text-slate-900 bg-white border border-red-400 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent;
  }

  /* Badge */
  .badge {
    @apply inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium;
  }

  .badge-success  { @apply badge bg-emerald-100 text-emerald-700; }
  .badge-warning  { @apply badge bg-amber-100 text-amber-700; }
  .badge-error    { @apply badge bg-red-100 text-red-700; }
  .badge-info     { @apply badge bg-brand-100 text-brand-700; }
  .badge-neutral  { @apply badge bg-slate-100 text-slate-600; }

  /* Alert inline */
  .alert {
    @apply flex gap-3 p-4 rounded-lg border text-sm;
  }

  .alert-info     { @apply alert bg-brand-50 border-brand-200 text-brand-700; }
  .alert-success  { @apply alert bg-emerald-50 border-emerald-200 text-emerald-700; }
  .alert-warning  { @apply alert bg-amber-50 border-amber-200 text-amber-700; }
  .alert-error    { @apply alert bg-red-50 border-red-200 text-red-700; }

  /* Table */
  .table-container {
    @apply bg-white rounded-xl border border-slate-200 overflow-hidden;
  }

  .table-header-cell {
    @apply px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide;
  }

  .table-cell {
    @apply px-4 py-3 text-sm text-slate-700;
  }

  .table-row {
    @apply border-b border-slate-100 hover:bg-slate-50 transition-colors;
  }

  /* Titulo de pagina padrao */
  .page-title {
    @apply text-2xl font-bold text-slate-900;
  }

  /* Titulo de seccao */
  .section-title {
    @apply text-lg font-semibold text-slate-800;
  }

  /* Texto muted */
  .text-muted {
    @apply text-sm text-slate-500;
  }

  /* Divider */
  .divider {
    @apply border-t border-slate-200;
  }

  /* Empty state */
  .empty-state {
    @apply flex flex-col items-center justify-center py-16 text-center;
  }

  .empty-state-icon {
    @apply size-12 text-slate-300 mb-4;
  }

  .empty-state-title {
    @apply text-sm font-semibold text-slate-700 mb-1;
  }

  .empty-state-description {
    @apply text-sm text-slate-500 max-w-sm;
  }

  /* Skeleton loading */
  .skeleton {
    @apply bg-slate-200 rounded animate-pulse;
  }
}
```

---

## Apendice: Checklist de conformidade

Antes de fazer merge de qualquer PR que toque no portal, verificar:

### Cores
- [ ] Nenhuma cor hardcoded em hex (usar sempre classes Tailwind ou CSS vars)
- [ ] Novos estados de cor seguem a tabela da seccao 2.7
- [ ] Texto sobre fundo colorido tem ratio >= 4.5:1 (AA)

### Tipografia
- [ ] Titulos de pagina usam `text-2xl font-bold text-slate-900`
- [ ] Corpo usa `text-sm` (nao `text-base` — o portal e denso)
- [ ] Sem `font-weight` hardcoded (usar classes Tailwind)

### Espacamento
- [ ] Padding de cards e `p-6` (nao `p-5`, nao `p-7`)
- [ ] Gaps de grid sao `gap-4` ou `gap-6` (nao valores arbitrarios)
- [ ] Sem `margin` ou `padding` em px hardcoded no inline style

### Componentes
- [ ] Botoes primarios usam `bg-brand-500 hover:bg-brand-600`
- [ ] Todos os botoes tem `focus-visible:ring-2` para acessibilidade
- [ ] Inputs tem `focus:ring-2 focus:ring-brand-500`
- [ ] Estados de erro usam `red-*`, sucesso `emerald-*`, aviso `amber-*`

### Iconografia
- [ ] Apenas `lucide-react` (sem heroicons, material icons, etc.)
- [ ] Icones de nav: `size-5 strokeWidth={1.5}`
- [ ] Icones em botoes: `size-4`
- [ ] Icones de estado: `strokeWidth={2}`

### Acessibilidade
- [ ] Imagens tem `alt` descritivo (nao "image" ou vazio)
- [ ] Botoes iconicos tem `aria-label`
- [ ] Formularios tem `label` associado a cada input
- [ ] Elementos interactivos sao acessiveis por teclado (Tab + Enter/Space)

---

*LSF Builder Pro Brand Guideline v1.0 — lsfbuilderpro.com*

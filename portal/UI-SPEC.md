# UI-SPEC.md -- LSF Builder Pro Portal

> Design contract for the SaaS portal at app.lsfbuilderpro.com
> Status: draft
> Date: 2026-04-06
> Target: Portuguese LSF construction professionals, age 40-60, mobile-first

---

## 1. Design System Foundation

### 1.1 Design Philosophy

Premium B2B dashboard aesthetic inspired by Stripe Dashboard, Linear, and Vercel.
Clean, modern, but PROFESSIONAL -- this is construction, not a tech startup.
Every element optimised for readability on mobile in outdoor/site conditions.

**Guiding principles:**
- Clarity over cleverness (construtores are not designers)
- Large touch targets (minimum 44px) for use on construction sites with gloves
- High contrast text for outdoor readability
- Minimal cognitive load: one primary action per screen
- Portuguese language throughout -- no English UI labels

### 1.2 Tool & Library Stack

| Layer | Tool | Version | Status |
|-------|------|---------|--------|
| Framework | Next.js | 15.x (App Router) | Installed |
| Styling | Tailwind CSS | 3.4.x | Installed |
| Icons | Lucide React | 0.460.x | Installed (not yet used -- migrate from inline SVGs) |
| Charts | Recharts | 2.13.x | Installed (not yet used -- replace manual bar chart) |
| Utility | clsx | 2.1.x | Installed |
| Payments | @stripe/stripe-js | 2.4.x | Installed |
| Design System | shadcn/ui | NOT installed | Recommended for future phases |
| Fonts | Inter (Google Fonts) | Variable | To be added |

**Note on shadcn:** The portal currently does not use shadcn. All components are hand-rolled with Tailwind utility classes. This is acceptable for the current scope (8 pages, 2 shared components). If the component count exceeds 15 shared components, initialise shadcn to prevent drift.

---

## 2. Design Tokens

### 2.1 Color Palette

#### Brand Colors (already in tailwind.config.js)

| Token | Hex | Usage |
|-------|-----|-------|
| `brand-50` | `#e8f4fd` | Active nav background, subtle highlights |
| `brand-100` | `#b8def8` | Chart background fill, info badges bg |
| `brand-200` | `#88c8f3` | Secondary text on brand bg |
| `brand-300` | `#58b2ee` | Hover states on brand surfaces |
| `brand-400` | `#2e9ce9` | Link hover state |
| `brand-500` | `#2E75B6` | PRIMARY -- CTAs, active nav text, logo, brand CTA sections |
| `brand-600` | `#255e92` | CTA hover, primary button hover |
| `brand-700` | `#1c476d` | CTA active/pressed |
| `brand-800` | `#133049` | Dark brand text (rare) |
| `brand-900` | `#0a1924` | Darkest brand (unused) |

#### Neutral Colors (Tailwind defaults -- use gray scale)

| Token | Hex | Usage |
|-------|-----|-------|
| `white` | `#ffffff` | Page backgrounds, card backgrounds |
| `gray-50` | `#f9fafb` | App shell background (body), section backgrounds, table header |
| `gray-100` | `#f3f4f6` | Dividers, skeleton loaders, subtle borders, tab pill bg |
| `gray-200` | `#e5e7eb` | Input borders (default), card borders |
| `gray-300` | `#d1d5db` | Disabled input borders, outline button borders |
| `gray-400` | `#9ca3af` | Placeholder text, tertiary text, icons (inactive) |
| `gray-500` | `#6b7280` | Secondary text (labels, metadata, timestamps) |
| `gray-600` | `#4b5563` | Nav text (inactive), body text secondary |
| `gray-700` | `#374151` | Body text, table cell text |
| `gray-900` | `#111827` | Headings, primary text, emphasis text |

#### Semantic Colors

| Token | Hex | Reserved For |
|-------|-----|-------------|
| `green-50` | `#f0fdf4` | Success badge bg |
| `green-100` | `#dcfce7` | Connected icon bg (WhatsApp) |
| `green-500` | `#22c55e` | WhatsApp connect button, success icons, positive credit badge |
| `green-600` | `#16a34a` | Success hover, positive amounts |
| `red-50` | `#fef2f2` | Error badge bg, destructive button hover bg |
| `red-200` | `#fecaca` | Destructive button border |
| `red-500` | `#ef4444` | Error messages, negative credit amounts, destructive actions |
| `red-600` | `#dc2626` | Error hover |
| `yellow-50` | `#fefce8` | Warning badge bg |
| `yellow-600` | `#ca8a04` | Warning text, medium score |
| `blue-50` | `#eff6ff` | Info badge bg, bonus credit badge bg |
| `blue-600` | `#2563eb` | Info text, bonus credit badge text |

#### 60/30/10 Color Split

| Proportion | Color | Where |
|------------|-------|-------|
| 60% dominant | `white` + `gray-50` | Page bg, card bg, content areas |
| 30% secondary | `gray-100` to `gray-300` | Borders, dividers, table headers, sidebar border |
| 10% accent | `brand-500` | Primary CTA buttons, active nav, logo text, balance card bg, pricing highlight border, links |

**Accent (`brand-500`) is ONLY used on these elements:**
- Primary action buttons ("Comecar Gratis", "Comprar", "Guardar Alteracoes", "Enviar codigo")
- Active sidebar nav item text + background tint
- Logo/brand name text
- Hero CTA section background (full-bleed)
- Pricing card "popular" border highlight
- Links in body text
- Balance card background (credits page)
- Focus ring on inputs
- Spinner/loading indicator

### 2.2 Typography

#### Font Family

```css
/* Add to globals.css -- replace current system font stack */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}
```

**Why Inter:** Designed for screens, excellent legibility at small sizes, free, widely used by Stripe/Linear/Vercel. Fallback to system fonts ensures zero FOUT delay.

#### Type Scale (4 sizes)

| Token | Size | Weight | Line Height | Use |
|-------|------|--------|-------------|-----|
| `text-sm` | 14px (0.875rem) | 400 | 1.43 (20px) | Labels, metadata, timestamps, badge text, helper text, table cells |
| `text-base` | 16px (1rem) | 400 | 1.5 (24px) | Body text, input values, nav items, descriptions |
| `text-xl` | 20px (1.25rem) | 600 | 1.4 (28px) | Card titles, section subheadings, modal titles |
| `text-2xl` | 24px (1.5rem) | 700 | 1.33 (32px) | Page titles ("Dashboard", "Creditos", "Leads") |

**Additional sizes for landing page only:**

| Token | Size | Weight | Line Height | Use |
|-------|------|--------|-------------|-----|
| `text-3xl` | 30px (1.875rem) | 700 | 1.33 | Landing section headings, stats numbers |
| `text-4xl` | 36px (2.25rem) | 700 | 1.22 | Pricing amount, balance amount |
| `text-5xl` | 48px (3rem) | 700 | 1.15 | Landing hero heading (desktop only) |

#### Font Weights (2 primary + 1 auxiliary)

| Weight | Token | Use |
|--------|-------|-----|
| 400 (Regular) | `font-normal` | Body text, labels, descriptions, table cells |
| 600 (Semibold) | `font-semibold` | Section titles, card titles, nav active, form labels |
| 700 (Bold) | `font-bold` | Page headings, hero text, numbers/KPIs, pricing amounts |

**Rules:**
- Never use `font-thin` (100), `font-light` (300), or `font-black` (900)
- `font-medium` (500) is acceptable ONLY for button text and tab labels
- Maximum two font weights per visual block

### 2.3 Spacing Scale (8-point grid)

All spacing uses multiples of 4px. Reference values:

| Token | Value | Common Use |
|-------|-------|-----------|
| `1` | 4px | Icon-to-text gap inside badges, tight vertical spacing |
| `1.5` | 6px | Internal padding of very small elements |
| `2` | 8px | Gap between related inline elements, tight padding |
| `2.5` | 10px | Button vertical padding (py-2.5) |
| `3` | 12px | Icon-to-label gap in nav items, small card padding |
| `4` | 16px | Standard gap between list items, nav padding, form field spacing |
| `6` | 24px | Card padding, section internal spacing, sidebar header padding |
| `8` | 32px | Main content padding, gap between major sections |
| `10` | 40px | -- |
| `12` | 48px | Large section padding (landing page sections) |
| `16` | 64px | Hero vertical padding |
| `20` | 80px | Landing hero vertical padding (py-20) |

**Page content padding:**
- Desktop: `p-8` (32px) for main content area
- Mobile: `p-4` (16px) or `px-4 py-6` (16px horizontal, 24px vertical)

**Card internal padding:** `p-6` (24px) consistently across ALL cards.

**Form field spacing:** `space-y-4` (16px) between fields within a form.

**Section spacing:** `mb-6` (24px) between page title and first content block. `mb-8` (32px) between major content sections on the same page.

### 2.4 Border Radius

| Token | Value | Use |
|-------|-------|-----|
| `rounded-md` | 6px | Badges, tab pills, small interactive elements |
| `rounded-lg` | 8px | Buttons, inputs, dropdown menus, table container |
| `rounded-xl` | 12px | Cards, modals, balance card, stat cards |
| `rounded-2xl` | 16px | Auth cards (login, register), QR code container |
| `rounded-full` | 9999px | Avatars, circular icons, badge pills, color picker |

**Rules:**
- Never use `rounded-sm` (2px) or `rounded-none`
- Cards ALWAYS use `rounded-xl`
- Buttons ALWAYS use `rounded-lg`
- Inputs ALWAYS use `rounded-lg`

### 2.5 Shadows

| Token | Value | Use |
|-------|-------|-----|
| `shadow-sm` | `0 1px 2px 0 rgb(0 0 0 / 0.05)` | Default cards, feature cards, auth cards |
| `shadow-md` | `0 4px 6px -1px rgb(0 0 0 / 0.1)` | "Popular" pricing card, elevated cards |
| `shadow-lg` | `0 10px 15px -3px rgb(0 0 0 / 0.1)` | Hover state on pricing cards, modals |

**Rules:**
- Most cards use `border border-gray-100` with NO shadow (clean look)
- Only landing page feature cards use `shadow-sm`
- Modal overlay uses `bg-black/50` backdrop
- Shadow transitions on hover: `transition-shadow hover:shadow-lg`

### 2.6 Transitions

| Property | Duration | Easing | Use |
|----------|----------|--------|-----|
| `transition-colors` | 150ms | ease-in-out | Button hover, link hover, nav hover |
| `transition-shadow` | 150ms | ease-in-out | Card hover on pricing |
| `transition-all` | 200ms | ease-in-out | Mobile sidebar slide, tab switch |

**Rules:**
- NEVER use transitions longer than 300ms
- Use `transition-colors` (not `transition-all`) for buttons and links
- Loading spinners: `animate-spin` (Tailwind built-in)
- Skeleton loaders: `animate-pulse` (Tailwind built-in)

---

## 3. Component Specifications

### 3.1 Buttons

#### Primary Button
```
Classes: px-6 py-2.5 bg-brand-500 text-white rounded-lg text-sm font-medium
         hover:bg-brand-600 transition-colors disabled:opacity-50
Min height: 40px (touch target compliant)
Min width: 120px for standalone CTAs
```

**States:**
| State | Visual |
|-------|--------|
| Default | `bg-brand-500 text-white` |
| Hover | `bg-brand-600` |
| Active/Pressed | `bg-brand-700` |
| Disabled | `opacity-50 cursor-not-allowed` |
| Loading | Text changes to "A processar..." / "A guardar..." + `opacity-50` |

#### Secondary Button (Outline)
```
Classes: px-4 py-2 text-sm border border-gray-200 text-gray-600 rounded-lg
         hover:bg-gray-50 transition-colors
```

#### Destructive Button
```
Classes: px-4 py-2 text-sm border border-red-200 text-red-500 rounded-lg
         hover:bg-red-50 transition-colors
```

#### Ghost Button
```
Classes: px-3 py-2 text-sm text-gray-500 hover:text-gray-700 transition-colors
         (no border, no background)
```

#### Full-Width Button (Auth pages)
```
Classes: w-full py-3 bg-brand-500 text-white rounded-lg font-medium
         hover:bg-brand-600 transition-colors disabled:opacity-50
Height: 48px (py-3 = 12px top + 12px bottom + 24px line-height)
```

#### WhatsApp Connect Button
```
Classes: px-6 py-3 bg-green-500 text-white rounded-lg font-medium
         hover:bg-green-600 disabled:opacity-50 transition-colors
```

### 3.2 Inputs

#### Text Input
```
Classes: w-full px-4 py-3 border border-gray-200 rounded-lg
         focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent
         text-base text-gray-900 placeholder:text-gray-400
Height: 48px (py-3 + text = comfortable touch target)
```

**States:**
| State | Visual |
|-------|--------|
| Default | `border-gray-200` |
| Focus | `ring-2 ring-brand-500 border-transparent` |
| Error | `border-red-500 ring-2 ring-red-200` (to be implemented) |
| Disabled | `bg-gray-50 text-gray-400 cursor-not-allowed` |

#### Textarea
```
Same as text input + resize-none + rows={3} minimum
```

#### Input Label
```
Classes: block text-sm font-medium text-gray-700 mb-1
```

#### Helper Text
```
Classes: text-xs text-gray-400 mt-1
```

#### Error Text
```
Classes: text-red-500 text-sm mt-2
```

### 3.3 Cards

#### Standard Card (KPI, Config sections)
```
Classes: bg-white rounded-xl border border-gray-100 p-6
No shadow by default. Border provides visual separation.
```

#### KPI Card (Dashboard)
```html
<div class="bg-white rounded-xl border border-gray-100 p-6">
  <p class="text-sm text-gray-500">{label}</p>
  <p class="text-3xl font-bold text-gray-900 mt-1">{value}</p>
  <p class="text-xs text-gray-400 mt-1">{subtitle}</p>
</div>
```

#### Balance Card (Credits page -- accent bg)
```
Classes: bg-brand-500 text-white rounded-xl p-6
Inner text: brand-100 for labels, white for values, brand-200 for metadata
```

#### Pricing Card
```
Classes: bg-white p-6 rounded-xl border-2 transition-shadow hover:shadow-lg
Default: border-gray-100
Popular: border-brand-500 shadow-md
```

#### Feature Card (Landing)
```
Classes: bg-white p-6 rounded-xl shadow-sm border border-gray-100
```

#### Auth Card (Login, Register)
```
Classes: bg-white rounded-2xl shadow-sm border border-gray-100 p-8
Max width: max-w-md (448px)
```

### 3.4 Tables

#### Table Container
```
Classes: bg-white rounded-xl border border-gray-100 overflow-hidden
```

#### Table Header
```
Classes: bg-gray-50
<th>: px-4 py-3 text-left text-gray-500 font-medium text-sm
```

#### Table Row
```
<tr>: hover:bg-gray-50 (interactive rows add cursor-pointer)
<td>: px-4 py-3 text-sm
Body divider: divide-y divide-gray-50
```

#### Table Text Hierarchy
| Column Type | Classes |
|-------------|---------|
| Primary (name) | `font-medium text-gray-900` |
| Data | `text-gray-700` |
| Metadata | `text-gray-500` |
| Timestamp | `text-gray-500 text-xs` |
| Numeric (positive) | `text-right font-medium text-green-600` |
| Numeric (negative) | `text-right font-medium text-red-600` |

#### Empty Table State
```html
<tr>
  <td colspan="{n}" class="px-4 py-8 text-center text-gray-400">
    {empty state copy -- see Section 6}
  </td>
</tr>
```

### 3.5 Badges

#### Status Badge
```
Base: inline-block px-2 py-0.5 rounded-full text-xs font-medium
```

| Variant | Classes |
|---------|---------|
| Success | `bg-green-50 text-green-600` |
| Warning | `bg-yellow-50 text-yellow-600` |
| Error | `bg-red-50 text-red-600` |
| Info | `bg-blue-50 text-blue-600` |
| Neutral | `bg-gray-100 text-gray-600` |
| Brand | `bg-brand-500 text-white` |

**Usage by context:**
- Credit transaction "compra": Success badge
- Credit transaction "bonus": Info badge
- Credit transaction "consumo": Error badge
- Lead score >= 7: Success badge
- Lead score 4-6: Warning badge
- Lead score < 4: Neutral badge
- Plan "Mais Popular": Brand badge
- Category tags: Neutral badge
- Discount percentage: Success badge with "-{n}%"

### 3.6 Tab Pills (Credits page pattern)

```
Container: flex gap-1 bg-gray-100 rounded-lg p-1 w-fit
Active tab: bg-white text-gray-900 shadow-sm px-4 py-2 rounded-md text-sm font-medium
Inactive tab: text-gray-500 hover:text-gray-700 px-4 py-2 rounded-md text-sm font-medium
Transition: transition-colors
```

### 3.7 Modal / Dialog

```
Overlay: fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4
Container: bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-8
Close button: text-gray-400 hover:text-gray-600 text-2xl, positioned top-right
Title: text-xl font-bold text-gray-900
```

**Behaviour:**
- Click overlay to dismiss (non-destructive modals only)
- Click content to prevent propagation (`e.stopPropagation()`)
- Scroll content within modal, not the body
- No close-on-Escape yet (to be added with accessibility)

### 3.8 Sidebar Navigation

```
Container: w-64 bg-white border-r border-gray-200 min-h-screen flex flex-col
Logo area: p-6 border-b border-gray-100
Nav area: flex-1 p-4 space-y-1
Footer: p-4 border-t border-gray-100
```

#### Nav Item
```
Base: flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
Active: bg-brand-50 text-brand-600
Inactive: text-gray-600 hover:bg-gray-50 hover:text-gray-900
Icon: w-5 h-5 flex-shrink-0 (Lucide icon -- migrate from inline SVG)
```

### 3.9 Loading States

#### Full Page Loading (PortalLayout)
```html
<div class="min-h-screen flex items-center justify-center">
  <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500" />
</div>
```

#### Skeleton Card
```html
<div class="h-28 bg-gray-100 rounded-xl animate-pulse" />
```

#### Skeleton Table Row
```html
<div class="h-14 bg-gray-100 rounded-lg animate-pulse" />
```

#### Button Loading
```
Text changes to Portuguese gerund: "A processar...", "A guardar...", "A enviar...", "A criar conta..."
Button disabled state applied.
No spinner inside buttons -- text change only.
```

#### Inline Spinner (WhatsApp waiting)
```html
<div class="flex items-center gap-2 text-brand-500">
  <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-brand-500" />
  <span class="text-sm">A espera da leitura...</span>
</div>
```

---

## 4. Layout Specifications

### 4.1 App Shell (Authenticated pages)

```
+------------------+--------------------------------------------+
| Sidebar (w-64)   | Main Content (flex-1 p-8)                  |
|                   |                                            |
| Logo + Company    | Page Title (text-2xl font-bold mb-6)       |
| Nav Items         | Content (max-w-6xl or max-w-5xl or 2xl)   |
| ---               |                                            |
| Sair button       |                                            |
+------------------+--------------------------------------------+
```

**Desktop:** Sidebar fixed at 256px (w-64). Main content fills remaining width.
**Mobile:** Sidebar hidden. Hamburger menu in top bar. Main content full-width with `px-4`.

### 4.2 Page Max Widths

| Page | Max Width | Reason |
|------|-----------|--------|
| Dashboard | `max-w-6xl` (1152px) | Wide grid of KPI cards |
| Credits | `max-w-5xl` (1024px) | 4-column pricing grid |
| Leads | `max-w-6xl` (1152px) | Wide table with many columns |
| Configuration | `max-w-2xl` (672px) | Form-based, single column |
| WhatsApp | `max-w-xl` (576px) | Single focused task |
| Landing page | `max-w-6xl` (1152px) | Marketing layout |
| Auth pages | `max-w-md` (448px) | Centered single column |

### 4.3 Grid Patterns

#### KPI Cards (Dashboard)
```
Desktop: grid grid-cols-2 md:grid-cols-4 gap-4
Tablet: 2 columns
Mobile: 2 columns (cards stack vertically is too slow to scan)
```

#### Pricing Cards
```
Desktop: grid md:grid-cols-4 gap-4 (landing) / gap-6 (landing expanded)
Tablet: grid grid-cols-2 gap-4
Mobile: grid grid-cols-1 gap-4 (single column stack)
```

#### Feature Cards (Landing)
```
Desktop: grid md:grid-cols-3 gap-8
Tablet: grid grid-cols-2 gap-6
Mobile: grid grid-cols-1 gap-4
```

#### Form Layout (Configuration)
```
Single column, full width within max-w-2xl container.
Sections separated by individual cards with mb-6.
Grid inside account info card: grid grid-cols-2 gap-4 text-sm
```

### 4.4 Page-by-Page Layout

#### Landing Page (/)
```
[Header] border-b border-gray-100, max-w-6xl, flex justify-between
  Left: Logo (text-2xl font-bold text-brand-500)
  Right: "Entrar" (ghost) + "Comecar Gratis" (primary)

[Hero] py-20, max-w-4xl, text-center
  H2: text-5xl font-bold (mobile: text-3xl)
  Subtitle: text-xl text-gray-500 mt-6 (mobile: text-base)
  CTAs: flex gap-4 justify-center mt-10 (mobile: flex-col)
  Stats: flex gap-8 justify-center mt-12 (if available)

[Features] py-16 bg-gray-50, max-w-6xl
  Title: text-3xl font-bold text-center mb-12
  Grid: md:grid-cols-3 gap-8

[Pricing] py-16, max-w-6xl
  Title: text-3xl font-bold text-center mb-4
  Subtitle: text-gray-500 text-center mb-12
  Grid: md:grid-cols-4 gap-6

[CTA Section] py-16 bg-brand-500 text-center
  Title: text-3xl font-bold text-white
  Subtitle: text-brand-100 text-lg mt-4
  Button: bg-white text-brand-500 mt-8

[Footer] py-8 border-t, flex justify-between text-sm text-gray-500
```

#### Login Page (/login)
```
Centered vertically: min-h-screen flex items-center justify-center
Container: max-w-md w-full
Brand: text-2xl font-bold text-brand-500, subtitle text-gray-500
Card: bg-white rounded-2xl shadow-sm border border-gray-100 p-8
Step 1: Email field + "Enviar codigo de acesso" button
Step 2: Code field (text-center text-2xl tracking-widest) + "Entrar" button
Footer: link to /registar
```

#### Register Page (/registar)
```
Same centred layout as Login.
4 fields: Nome da empresa*, Email*, Telefone*, NIF (optional)
CTA: "Criar Conta Gratis"
Helper: "14 dias de trial. Sem cartao de credito."
Footer: link to /login
```

#### Dashboard (/dashboard)
```
Page title: "Dashboard" (text-2xl font-bold mb-6)
KPI row 1: 4 cards (Saldo, Leads 7d, Orcamentos, Score Agente)
KPI row 2: 3 cards (Leads 30d, Plantas, Creditos consumidos)
Chart: Consumo ultimos 7 dias (Recharts bar chart inside standard card)
```

#### Credits (/creditos)
```
Page title: "Creditos" (text-2xl font-bold mb-6)
Balance card: full-width brand-500 bg with saldo, plano, totals
Tab pills: Comprar | Historico | Tabela de Precos
Tab content: Packages grid / Transaction table / Actions table
```

#### Leads (/leads)
```
Page title row: flex justify-between -- "Leads" + "{n} total"
Table: 8 columns (Nome, Telefone, Tipologia, Area, Zona, Score, Data, Proj.)
Row click: opens modal with lead detail
Modal: 2-col grid of lead info, projects list, credits spent
```

#### Configuration (/configuracao)
```
Page title: "Configuracao" (text-2xl font-bold mb-6)
Section cards stacked:
  1. Conta (read-only info grid)
  2. Persona do Agente IA (3 fields: nome, tom, saudacao)
  3. Marca (logo URL + color picker)
  4. Notificacoes (Telegram Chat ID)
Save button: "Guardar Alteracoes"
GDPR section: "Exportar dados" + "Apagar conta" (destructive)
```

#### WhatsApp (/configuracao/whatsapp)
```
Page title: "WhatsApp" (text-2xl font-bold mb-6)
Single card, centered content, 3 states:
  1. Not connected: icon (gray) + "WhatsApp nao ligado" + "Ligar WhatsApp" (green)
  2. QR Code: QR image in border frame + step instructions + spinner
  3. Connected: check icon (green) + "WhatsApp Ligado" + number + Desligar/Verificar
```

---

## 5. Mobile Adaptations

### 5.1 Breakpoints

| Breakpoint | Width | Behaviour |
|------------|-------|-----------|
| Default (mobile) | < 768px | Single column, sidebar hidden, hamburger nav |
| `md` | >= 768px | Tablet -- 2-col grids, sidebar visible |
| `lg` | >= 1024px | Desktop -- full grids, spacious padding |

### 5.2 Mobile-Specific Changes

#### Sidebar
- **Mobile:** Hidden by default. Toggle via hamburger icon in a top bar.
- **Top bar (mobile only):** `fixed top-0 w-full h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 z-40`
- Left: Hamburger icon (24px Lucide `Menu`). Right: Brand name.
- When open: sidebar slides from left with `fixed inset-y-0 left-0 z-50 w-64` + overlay `bg-black/50`
- Body gets `pt-14` to account for fixed top bar.

#### Main Content Padding
- Desktop: `p-8` (32px all sides)
- Mobile: `px-4 py-6` (16px horizontal, 24px vertical)

#### KPI Cards
- Desktop: `grid-cols-4`
- Mobile: `grid-cols-2` (2x2 grid, NOT single column -- too much scrolling)

#### Pricing Cards
- Desktop: `grid-cols-4`
- Mobile: `grid-cols-1` (stack -- each card needs full width for readability)

#### Tables
- Mobile: Horizontal scroll with `-mx-4 overflow-x-auto` wrapper
- OR: Transform to card layout for leads table on mobile (future improvement)
- Minimum: ensure table scrolls horizontally without breaking layout

#### Landing Hero
- Desktop: `text-5xl` heading
- Mobile: `text-3xl` heading, `text-base` subtitle
- CTAs: `flex-col` (stack vertically) instead of `flex-row`

#### Auth Pages
- Already responsive (max-w-md centres itself, px-4 prevents edge touch)

#### Touch Targets
- All interactive elements: minimum 44px height
- Buttons: `py-2.5` (40px) on standard, `py-3` (48px) on auth forms
- Nav items: `py-2.5` (40px) -- acceptable given padding context
- Table rows: `py-3` (12px top + 12px bottom + 20px text = 44px) -- compliant

---

## 6. Copywriting Contract

### 6.1 Primary CTAs by Page

| Page | CTA Label | Context |
|------|-----------|---------|
| Landing hero | "Comecar Gratis -- 500 Creditos" | Primary hero button |
| Landing hero secondary | "Ver Precos" | Scroll to pricing |
| Landing pricing | "Comecar" | Per pricing card |
| Landing CTA section | "Registar Agora" | Bottom CTA |
| Login step 1 | "Enviar codigo de acesso" | Submit email |
| Login step 2 | "Entrar" | Verify code |
| Register | "Criar Conta Gratis" | Submit registration |
| Dashboard | (no CTA -- informational) | -- |
| Credits - Buy | "Comprar" | Per package card |
| Credits - Balance | (no CTA -- display) | -- |
| Config | "Guardar Alteracoes" | Save form |
| WhatsApp (disconnected) | "Ligar WhatsApp" | Start setup |
| WhatsApp (connected) | "Verificar estado" | Check status |

### 6.2 Empty States

| Context | Copy |
|---------|------|
| Leads table empty | "Sem leads ainda" |
| Credit history empty | "Sem transaccoes" |
| Dashboard loading failed | "Nao foi possivel carregar os dados. Tente novamente." |
| WhatsApp disconnected | "Ligue o WhatsApp para que o agente comece a responder automaticamente aos seus leads." |
| No projects in lead detail | (section hidden -- do not show empty state) |

### 6.3 Error States

| Context | Copy |
|---------|------|
| Login - invalid email | "Email nao encontrado. Verifique ou crie uma conta." |
| Login - invalid code | "Codigo invalido. Verifique e tente novamente." |
| Register - email exists | "Ja existe uma conta com este email." |
| Register - missing fields | "Preencha todos os campos obrigatorios." |
| API generic error | "Erro: {server message}" |
| Credit purchase fail | "Nao foi possivel processar o pagamento. Tente novamente." |
| Config save fail | "Erro: {server message}" |
| WhatsApp setup fail | Alert with error message |
| Network error | "Erro de ligacao. Verifique a sua internet e tente novamente." |

### 6.4 Loading States (Button text during async)

| Action | Loading Text |
|--------|-------------|
| Login - send code | "A enviar..." |
| Login - verify | "A verificar..." |
| Register | "A criar conta..." |
| Buy credits | "A processar..." |
| Save config | "A guardar..." |
| WhatsApp setup | "A preparar..." |

### 6.5 Success States

| Context | Copy | Display |
|---------|------|---------|
| Config saved | "Configuracao guardada!" | Inline green text, auto-dismiss 3s |
| Credit purchase | Redirect to Stripe checkout | -- |
| WhatsApp connected | "WhatsApp Ligado" + phone number | State change in card |

### 6.6 Destructive Actions

| Action | Confirmation Approach | Copy |
|--------|----------------------|------|
| Apagar conta | `window.confirm()` | "ATENCAO: Esta accao e irreversivel. Todos os seus dados serao apagados. Tem a certeza?" |
| Desligar WhatsApp | `window.confirm()` | "Tem a certeza que quer desligar o WhatsApp?" |
| Logout | No confirmation | Direct action |

**Future improvement:** Replace `window.confirm()` with custom modal dialogs that match the design system. For now, browser native confirms are acceptable for destructive actions.

---

## 7. Iconography

### 7.1 Icon Library

**Migrate to Lucide React** (already installed but unused). Replace all inline SVG path `<svg>` elements with Lucide components.

```tsx
import { Home, CreditCard, Users, Settings, MessageCircle } from 'lucide-react'
```

### 7.2 Icon Mapping

| Nav Item | Lucide Icon | Old SVG |
|----------|-------------|---------|
| Dashboard | `LayoutDashboard` | Heroicons home path |
| Creditos | `Coins` | Heroicons circle-dollar path |
| Leads | `Users` | Heroicons user-group path |
| Configuracao | `Settings` | Heroicons cog path |
| WhatsApp | `MessageCircle` | Heroicons chat-bubble path |

### 7.3 Icon Sizing

| Context | Size | Classes |
|---------|------|---------|
| Sidebar nav | 20px | `w-5 h-5` |
| Status icon (WhatsApp) | 32px | `w-8 h-8` |
| Status container | 64px | `w-16 h-16` (icon bg circle) |
| Close button | -- | `text-2xl` character `x` |

**Rules:**
- Icons ALWAYS use `stroke="currentColor"` (inherit color from parent)
- Icon stroke width: 1.5 (Lucide default) for nav, 2 for status icons
- Never use filled icons -- stroke only

---

## 8. Accessibility (WCAG 2.1 AA)

### 8.1 Color Contrast

| Pair | Ratio | Status |
|------|-------|--------|
| `gray-900` on `white` | 17.1:1 | PASS AAA |
| `gray-700` on `white` | 9.6:1 | PASS AAA |
| `gray-500` on `white` | 4.6:1 | PASS AA |
| `gray-400` on `white` | 3.0:1 | FAIL for body text -- use ONLY for placeholders, decorative |
| `brand-500` on `white` | 4.9:1 | PASS AA (large text) -- verify for small text |
| `white` on `brand-500` | 4.9:1 | PASS AA |
| `green-600` on `white` | 4.5:1 | PASS AA |
| `red-500` on `white` | 4.6:1 | PASS AA |

**Rules:**
- `gray-400` is ONLY for placeholder text and decorative elements, NEVER for informational text
- Body text minimum: `gray-700` (9.6:1)
- Secondary text: `gray-500` (4.6:1 -- passes AA)
- Interactive text must meet 4.5:1 minimum

### 8.2 Focus Management

```css
/* Add to globals.css */
*:focus-visible {
  outline: 2px solid #2E75B6;
  outline-offset: 2px;
  border-radius: 4px;
}
```

- All interactive elements must have visible focus indicators
- Focus ring: `ring-2 ring-brand-500` (Tailwind)
- Tab order follows visual order (no `tabindex` manipulation)

### 8.3 Semantic HTML

| Element | Required HTML |
|---------|---------------|
| Page title | `<h2>` (h1 reserved for brand in sidebar) |
| Section title | `<h3>` |
| Nav | `<nav>` with `aria-label="Navegacao principal"` |
| Sidebar | `<aside>` |
| Main content | `<main>` |
| Tables | `<table>` with `<thead>` and `<tbody>` |
| Form labels | `<label>` with `htmlFor` matching input `id` |
| Modal | `role="dialog"` + `aria-modal="true"` + `aria-labelledby` |
| Loading spinner | `role="status"` + `aria-label="A carregar"` |

### 8.4 Form Accessibility

- Every input MUST have a `<label>` (currently using `<label>` without `htmlFor` -- fix required)
- Required fields marked with `*` in label text (currently present)
- Error messages associated via `aria-describedby`
- Form submission via `<form onSubmit>` (currently correct)

### 8.5 Keyboard Navigation

- All interactive elements reachable via Tab
- Modal can be dismissed with Escape (to be implemented)
- Enter submits forms (currently correct via `<form>`)
- Table rows clickable -- add `role="button"` and `tabIndex={0}` + `onKeyDown={Enter}`

### 8.6 Responsive Text

- No text smaller than 12px (`text-xs` = 12px -- minimum)
- Body text at 16px (`text-base`) for readability on mobile
- Input text at 16px to prevent iOS zoom on focus
- Page titles at 24px minimum for visibility

---

## 9. Micro-Interactions & State Transitions

### 9.1 Page Load Sequence

1. **PortalLayout mount:** Show centred spinner (brand-500)
2. **Auth check fails:** Redirect to `/login` (instant, no flash)
3. **Auth check passes:** Render sidebar + main content
4. **Data loading:** Show skeleton loaders in content area
5. **Data loaded:** Replace skeletons with real content (no animation)

### 9.2 Tab Switching (Credits page)

- Instant content swap (no animation, no fade)
- Active tab gets `bg-white shadow-sm` within the pill container
- Inactive tabs have no background

### 9.3 Table Row Hover

- `hover:bg-gray-50` -- subtle highlight
- `cursor-pointer` on clickable rows (leads)
- No row selection state (single-click opens detail)

### 9.4 Modal Open/Close

- **Open:** Overlay fades in (no animation currently -- keep simple)
- **Close:** Click overlay or X button, instant removal
- **Future:** Add `transition-opacity duration-200` for overlay

### 9.5 Form Save Feedback

- Button text changes to loading state
- On success: Inline green text appears next to button, auto-dismisses after 3 seconds
- On error: Inline red text appears, persists until next action

### 9.6 WhatsApp QR Flow

- State 1 (disconnected) -> Click "Ligar WhatsApp" -> State 2 (QR displayed)
- QR displayed with spinner + "A espera da leitura..."
- Poll every 3 seconds for status change
- State 2 -> Connection detected -> State 3 (connected) -- instant state swap
- Timeout after 2 minutes: stop polling, user can retry

### 9.7 Credit Purchase

- Click "Comprar" -> Button shows "A processar..." + disabled
- Redirect to Stripe Checkout (full page redirect)
- Return to credits page after payment (via Stripe redirect URL)

---

## 10. Chart Specifications (Recharts)

### 10.1 7-Day Usage Chart (Dashboard)

Replace the current manual div-based bar chart with Recharts `BarChart`.

```
Container: Standard card (bg-white rounded-xl border border-gray-100 p-6)
Title: "Consumo ultimos 7 dias" (text-sm font-medium text-gray-500 mb-4)
Chart height: 160px (h-40)
Bar color: brand-500 (#2E75B6)
Bar radius: [4, 4, 0, 0] (rounded top)
X-axis: Day of week abbreviation in Portuguese (Seg, Ter, Qua, Qui, Sex, Sab, Dom)
X-axis text: text-xs text-gray-400
Y-axis: hidden (keep chart minimal)
Tooltip: Show "{day}: {n} creditos" on hover
Grid: hidden (clean look)
```

### 10.2 Chart Colors (for future charts)

| Series | Color | Hex |
|--------|-------|-----|
| Primary | brand-500 | #2E75B6 |
| Secondary | brand-200 | #88c8f3 |
| Tertiary | gray-300 | #d1d5db |
| Positive | green-500 | #22c55e |
| Negative | red-500 | #ef4444 |

---

## 11. Implementation Priority (Migration from current code)

### Phase 1: Tokens & Foundations (No visual change)
1. Add Inter font to `globals.css`
2. Add `focus-visible` styles to `globals.css`
3. Extend `tailwind.config.js` with any missing semantic color aliases

### Phase 2: Icon Migration
1. Replace all inline SVG paths in `Sidebar.tsx` with Lucide React components
2. Replace status icons in `WhatsApp` page with Lucide components

### Phase 3: Mobile Sidebar
1. Create mobile top bar with hamburger toggle
2. Add sidebar slide-in/slide-out for mobile
3. Add responsive padding to main content

### Phase 4: Accessibility Fixes
1. Add `htmlFor` to all `<label>` elements with matching `id` on inputs
2. Add `<main>`, `<nav>`, `<aside>` semantic wrappers
3. Add `aria-label` to navigation
4. Add `role="dialog"` and `aria-modal` to lead detail modal
5. Add keyboard dismiss (Escape) to modal

### Phase 5: Chart Migration
1. Replace manual bar chart in Dashboard with Recharts `BarChart`
2. Apply chart design tokens

### Phase 6: Error State Polish
1. Add input error styling (`border-red-500 ring-red-200`)
2. Add `aria-describedby` for error messages
3. Add network error handling for all API calls
4. Replace `window.confirm` with custom destructive action modals

---

## 12. File Reference

This spec describes the design contract for the following files:

| File | Role |
|------|------|
| `portal/tailwind.config.js` | Design tokens (colors) |
| `portal/src/app/globals.css` | Global styles (font, focus) |
| `portal/src/app/layout.tsx` | Root layout, metadata |
| `portal/src/components/Sidebar.tsx` | Navigation component |
| `portal/src/components/PortalLayout.tsx` | Auth guard + shell layout |
| `portal/src/app/page.tsx` | Landing page |
| `portal/src/app/login/page.tsx` | Login (magic link) |
| `portal/src/app/registar/page.tsx` | Registration |
| `portal/src/app/dashboard/page.tsx` | Dashboard with KPIs |
| `portal/src/app/creditos/page.tsx` | Credits management |
| `portal/src/app/leads/page.tsx` | Lead list + detail modal |
| `portal/src/app/configuracao/page.tsx` | Settings / persona config |
| `portal/src/app/configuracao/whatsapp/page.tsx` | WhatsApp connection |

---

## 13. Registry & Third-Party Components

**Registry:** None. No shadcn installed. No third-party component registries.

All components are hand-rolled with Tailwind CSS utility classes. The current component count (2 shared components: Sidebar, PortalLayout) does not justify a component library.

**If shadcn is initialised in the future**, the following official components would be candidates for adoption:
- `button` (replace hand-rolled button classes)
- `input` (replace hand-rolled input classes)
- `table` (replace hand-rolled table markup)
- `badge` (replace hand-rolled badge classes)
- `dialog` (replace hand-rolled modal)
- `tabs` (replace hand-rolled tab pills)
- `card` (replace hand-rolled card classes)
- `dropdown-menu` (for future user menu)

---

*End of design contract. This document is the visual source of truth for the LSF Builder Pro portal.*

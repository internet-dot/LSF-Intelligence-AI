"""Generate Cronograma Financeiro PDF - integrated with Mapa de Quantidade"""
import requests

# Load logo
with open('c:/Users/PC/Desktop/SKILL/logo_obrasnet_small_b64.txt') as f:
    logo_b64 = f.read().strip()

def fmt(v):
    return f"{v:,.2f}".replace(",", " ")

def pct(v):
    return f"{v:.1f}%"

# ---- Budget data from Mapa de Quantidade ----
TOTAL_OBRA = 192249.79
categorias = [
    {"nome": "0. Estaleiro e Preparacao Terreno", "valor": 4396.62, "inicio": 1, "fim": 1},
    {"nome": "1. Fundacoes", "valor": 13412.70, "inicio": 1, "fim": 2},
    {"nome": "2. Paredes Exteriores LSF", "valor": 22631.35, "inicio": 2, "fim": 4},
    {"nome": "3. Paredes Interiores LSF", "valor": 9700.50, "inicio": 3, "fim": 5},
    {"nome": "4. Impermeabilizacoes", "valor": 4037.29, "inicio": 2, "fim": 3},
    {"nome": "5. Cobertura", "valor": 11063.59, "inicio": 3, "fim": 4},
    {"nome": "6. Caixilharias e Portas", "valor": 11667.20, "inicio": 5, "fim": 6},
    {"nome": "7. Acabamentos", "valor": 35928.90, "inicio": 7, "fim": 10},
    {"nome": "8. WC e Cozinha", "valor": 17847.00, "inicio": 8, "fim": 10},
    {"nome": "9. Instalacoes Electricas", "valor": 1492.20, "inicio": 4, "fim": 7},
    {"nome": "10. Instalacoes Hidraulicas", "valor": 7757.90, "inicio": 3, "fim": 6},
    {"nome": "11. Drenagem Aguas Pluviais", "valor": 1569.40, "inicio": 2, "fim": 3},
    {"nome": "12. Telecomunicacoes ITED", "valor": 902.60, "inicio": 6, "fim": 7},
]

# Margem 35%
MARGEM_PCT = 35
total_materiais = sum(c["valor"] for c in categorias)

# Calculate peso % and monthly distribution
for c in categorias:
    c["peso"] = round(c["valor"] / total_materiais * 100, 1)
    duracao = c["fim"] - c["inicio"] + 1
    c["mensal"] = c["valor"] / duracao
    c["duracao"] = duracao

# Monthly financial distribution (with margem applied proportionally)
meses = []
for m in range(1, 13):
    valor_mes = 0
    for c in categorias:
        if c["inicio"] <= m <= c["fim"]:
            valor_mes += c["mensal"]
    # Apply margem proportionally
    valor_mes_total = valor_mes * (1 + MARGEM_PCT / 100)
    meses.append({"mes": m, "valor": round(valor_mes_total, 2)})

# Calculate percentages and accumulated
acumulado = 0
for m in meses:
    acumulado += m["valor"]
    m["acumulado"] = round(acumulado, 2)
    m["pct"] = round(m["valor"] / TOTAL_OBRA * 100, 1)
    m["pct_acum"] = round(m["acumulado"] / TOTAL_OBRA * 100, 1)

# Month names in PT
nomes_meses = ["", "Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"]

# ---- Build HTML ----

# Table 1: Monthly financial distribution
tabela_mensal = ""
for m in meses:
    # Bar width for visual
    bar_w = max(2, m["pct"] * 3)
    tabela_mensal += f'''<tr>
        <td class="c"><strong>Mes {m["mes"]}</strong></td>
        <td class="r">{pct(m["pct"])}</td>
        <td class="r">{fmt(m["valor"])} &euro;</td>
        <td class="r"><strong>{pct(m["pct_acum"])}</strong></td>
        <td class="r"><strong>{fmt(m["acumulado"])} &euro;</strong></td>
        <td><div class="bar" style="width:{bar_w}%"></div></td>
    </tr>\n'''

# Table 2: Distribution by category with Gantt
tabela_cats = ""
for c in categorias:
    valor_total = round(c["valor"] * (1 + MARGEM_PCT / 100), 2)
    peso_total = round(valor_total / TOTAL_OBRA * 100, 1)
    # Gantt bar position
    left = (c["inicio"] - 1) / 12 * 100
    width = c["duracao"] / 12 * 100
    gantt = f'<div class="gantt-bar" style="left:{left}%;width:{width}%"></div>'
    tabela_cats += f'''<tr>
        <td style="font-size:9px">{c["nome"]}</td>
        <td class="c">{peso_total}%</td>
        <td class="c">{c["inicio"]}</td>
        <td class="c">{c["fim"]}</td>
        <td class="c">{c["duracao"]}</td>
        <td class="r">{fmt(valor_total)} &euro;</td>
        <td class="gantt-cell"><div class="gantt-track">{gantt}</div></td>
    </tr>\n'''

# Curva S - SVG chart
svg_w = 500
svg_h = 180
svg_points = []
for m in meses:
    x = 40 + (m["mes"] - 1) * (svg_w - 80) / 11
    y = svg_h - 25 - (m["pct_acum"] / 100) * (svg_h - 50)
    svg_points.append(f"{x},{y}")

svg_line = " ".join(svg_points)
svg_dots = ""
svg_labels = ""
for i, m in enumerate(meses):
    x = 40 + (m["mes"] - 1) * (svg_w - 80) / 11
    y = svg_h - 25 - (m["pct_acum"] / 100) * (svg_h - 50)
    svg_dots += f'<circle cx="{x}" cy="{y}" r="4" fill="#64b5f6" stroke="#1a2744" stroke-width="1.5"/>\n'
    if m["mes"] % 2 == 1 or m["mes"] == 12:
        svg_labels += f'<text x="{x}" y="{y - 10}" text-anchor="middle" font-size="8" fill="#1a2744" font-weight="600">{pct(m["pct_acum"])}</text>\n'

# Grid lines
svg_grid = ""
for p in [25, 50, 75, 100]:
    gy = svg_h - 25 - (p / 100) * (svg_h - 50)
    svg_grid += f'<line x1="40" y1="{gy}" x2="{svg_w - 40}" y2="{gy}" stroke="#e0e6ed" stroke-width="0.5" stroke-dasharray="3,3"/>\n'
    svg_grid += f'<text x="35" y="{gy + 3}" text-anchor="end" font-size="8" fill="#999">{p}%</text>\n'

# X axis labels
svg_xaxis = ""
for m in meses:
    x = 40 + (m["mes"] - 1) * (svg_w - 80) / 11
    svg_xaxis += f'<text x="{x}" y="{svg_h - 8}" text-anchor="middle" font-size="8" fill="#666">M{m["mes"]}</text>\n'

curva_s_svg = f'''<svg viewBox="0 0 {svg_w} {svg_h}" style="width:100%;max-width:500px">
    <rect x="40" y="5" width="{svg_w - 80}" height="{svg_h - 35}" fill="#f8f9fb" rx="4"/>
    {svg_grid}
    <polyline points="{svg_line}" fill="none" stroke="#64b5f6" stroke-width="2.5" stroke-linejoin="round"/>
    <polyline points="40,{svg_h - 25} {svg_line} {40 + 10 * (svg_w - 80) / 11},{svg_h - 25 - (meses[11]["pct_acum"] / 100) * (svg_h - 50)}" fill="url(#grad)" opacity="0.15"/>
    <defs><linearGradient id="grad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#64b5f6"/><stop offset="100%" stop-color="#64b5f6" stop-opacity="0"/></linearGradient></defs>
    {svg_dots}
    {svg_labels}
    {svg_xaxis}
</svg>'''

# Identify peak months
picos = sorted(meses, key=lambda x: x["valor"], reverse=True)[:3]
pico_txt = ", ".join([f"Mes {p['mes']} ({fmt(p['valor'])} &euro;)" for p in picos])

# ---- FULL HTML ----
html = '''<!DOCTYPE html>
<html lang="pt"><head><meta charset="UTF-8">
<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: 'Inter', 'Helvetica Neue', Arial, sans-serif; color: #2d3436; background: #fff; padding: 0; font-size: 11px; line-height: 1.5; }
.header { background: linear-gradient(135deg, #0a1628 0%, #1a2744 50%, #243b6e 100%); color: white; padding: 28px 35px; display: flex; align-items: center; justify-content: space-between; }
.header-left { display: flex; align-items: center; gap: 20px; }
.header-logo { height: 55px; filter: brightness(1.1); }
.header-title { border-left: 2px solid rgba(255,255,255,0.3); padding-left: 20px; }
.header-title h1 { font-size: 18px; font-weight: 700; letter-spacing: 2px; margin-bottom: 2px; }
.header-title p { font-size: 11px; opacity: 0.7; font-weight: 300; letter-spacing: 1px; }
.header-ref { text-align: right; font-size: 10px; opacity: 0.8; }
.header-ref p { margin: 2px 0; }
.header-ref .ref-num { font-size: 13px; font-weight: 600; color: #64b5f6; }
.section { margin: 15px 35px; }
.section h2 { color: #1a2744; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px; padding-bottom: 6px; border-bottom: 2px solid #64b5f6; display: inline-block; }
table { width: 100%; border-collapse: collapse; font-size: 9.5px; margin-bottom: 15px; }
thead th { background: #1a2744; color: white; padding: 8px 8px; text-align: left; font-weight: 600; font-size: 8px; text-transform: uppercase; letter-spacing: 0.5px; }
td { padding: 6px 8px; border-bottom: 1px solid #f0f2f5; }
.r { text-align: right; }
.c { text-align: center; }
.bar { height: 14px; background: linear-gradient(90deg, #64b5f6, #1a2744); border-radius: 3px; min-width: 4px; }
.gantt-cell { padding: 4px 2px; width: 180px; }
.gantt-track { position: relative; height: 16px; background: #f0f2f5; border-radius: 3px; }
.gantt-bar { position: absolute; top: 2px; height: 12px; background: linear-gradient(90deg, #64b5f6, #1a2744); border-radius: 2px; }
.chart-container { text-align: center; margin: 10px 0; }
.resumo-exec { background: #f8f9fb; border: 1px solid #e0e6ed; border-radius: 8px; padding: 15px 20px; font-size: 10px; }
.resumo-exec h3 { color: #1a2744; font-size: 11px; margin-bottom: 8px; }
.resumo-exec ul { margin-left: 15px; }
.resumo-exec li { margin: 4px 0; }
.highlight-box { display: inline-block; background: linear-gradient(135deg, #0a1628, #1a2744); color: white; padding: 12px 20px; border-radius: 8px; margin: 5px; text-align: center; }
.highlight-box .val { font-size: 16px; font-weight: 700; color: #64b5f6; }
.highlight-box .label { font-size: 9px; opacity: 0.8; }
.highlights { text-align: center; margin: 15px 0; }
.footer { margin: 20px 35px 0 35px; padding: 15px 20px; border-top: 2px solid #1a2744; display: flex; align-items: center; justify-content: space-between; }
.footer-left { display: flex; align-items: center; gap: 12px; }
.footer-logo { height: 30px; opacity: 0.9; }
.footer-brand { font-size: 9px; color: #666; line-height: 1.5; }
.footer-brand strong { color: #1a2744; font-size: 10px; }
.footer-right { text-align: right; font-size: 9px; color: #999; line-height: 1.6; }
tr:nth-child(even) td { background: #fafbfc; }
</style></head>
<body>

<!-- HEADER -->
<div class="header">
    <div class="header-left">
        <img src="data:image/png;base64,''' + logo_b64 + '''" class="header-logo" />
        <div class="header-title">
            <h1>CRONOGRAMA FINANCEIRO</h1>
            <p>Construcao LSF - Light Steel Frame</p>
        </div>
    </div>
    <div class="header-ref">
        <p class="ref-num">CF-2026-0006</p>
        <p>Data: 15/02/2026</p>
        <p>Ref. Orcamento: MQ-2026-0006</p>
    </div>
</div>

<!-- HIGHLIGHTS -->
<div class="highlights">
    <div class="highlight-box">
        <div class="val">''' + fmt(TOTAL_OBRA) + ''' &euro;</div>
        <div class="label">Valor Total da Obra</div>
    </div>
    <div class="highlight-box">
        <div class="val">12 meses</div>
        <div class="label">Duracao Prevista</div>
    </div>
    <div class="highlight-box">
        <div class="val">13 capitulos</div>
        <div class="label">Categorias</div>
    </div>
    <div class="highlight-box">
        <div class="val">T3 - 150 m&sup2;</div>
        <div class="label">Tipologia</div>
    </div>
</div>

<!-- TABLE 1: MONTHLY FINANCIAL -->
<div class="section">
    <h2>Previsao de Desembolso Mensal</h2>
    <table>
        <thead><tr>
            <th class="c" style="width:8%">Mes</th>
            <th class="r" style="width:10%">% Mes</th>
            <th class="r" style="width:18%">Valor Mensal</th>
            <th class="r" style="width:10%">% Acum.</th>
            <th class="r" style="width:22%">Valor Acumulado</th>
            <th style="width:32%">Progresso</th>
        </tr></thead>
        <tbody>
''' + tabela_mensal + '''
        </tbody>
    </table>
</div>

<!-- CURVA S -->
<div class="section">
    <h2>Curva S Financeira - Evolucao Acumulada</h2>
    <div class="chart-container">
''' + curva_s_svg + '''
    </div>
</div>

<!-- TABLE 2: DISTRIBUTION BY CATEGORY -->
<div class="section">
    <h2>Distribuicao por Categoria - Cronograma Gantt</h2>
    <table>
        <thead><tr>
            <th style="width:25%">Categoria</th>
            <th class="c" style="width:7%">Peso</th>
            <th class="c" style="width:7%">Inicio</th>
            <th class="c" style="width:7%">Fim</th>
            <th class="c" style="width:7%">Meses</th>
            <th class="r" style="width:17%">Valor</th>
            <th style="width:30%">Gantt (12 meses)</th>
        </tr></thead>
        <tbody>
''' + tabela_cats + '''
        </tbody>
    </table>
</div>

<!-- RESUMO EXECUTIVO -->
<div class="section">
    <div class="resumo-exec">
        <h3>Resumo Executivo - Estrategia Financeira</h3>
        <ul>
            <li><strong>Fase Inicial (Meses 1-2):</strong> Investimento em estaleiro, fundacoes e inicio da estrutura. Desembolso moderado (~''' + pct(sum(m["pct"] for m in meses[:2])) + ''' do total).</li>
            <li><strong>Fase Estrutural (Meses 3-6):</strong> Pico de investimento com paredes, cobertura, impermeabilizacoes e inicio das instalacoes tecnicas.</li>
            <li><strong>Fase de Acabamentos (Meses 7-10):</strong> Maior desembolso concentrado - acabamentos, WC, cozinha. Periodo de maior exigencia financeira.</li>
            <li><strong>Fase Final (Meses 11-12):</strong> Retoques finais, limpeza e entrega. Desembolso minimo.</li>
            <li><strong>Picos de investimento:</strong> ''' + pico_txt + '''</li>
            <li><strong>Recomendacao:</strong> Prever fundo de reserva de 5-10% para imprevistos. Pagamentos faseados conforme autos de medicao mensais.</li>
        </ul>
    </div>
</div>

<!-- FOOTER -->
<div class="footer">
    <div class="footer-left">
        <img src="data:image/png;base64,''' + logo_b64 + '''" class="footer-logo" />
        <div class="footer-brand"><strong>OBRASNET UNIP LDA</strong> | NIF: 515866989 | Alvara IMPIC 94665<br/>R Abade Faria 18, 1Dto - 2725-475 Mem Martins, Sintra<br/>www.casaslsf.com | orcamento@casaslsf.com</div>
    </div>
    <div class="footer-right">Documento gerado automaticamente<br/>&copy; 2026 OBRASNET UNIP LDA</div>
</div>

</body></html>'''

# Save HTML
with open('c:/Users/PC/Desktop/SKILL/cronograma_financeiro.html', 'w', encoding='utf-8') as f:
    f.write(html)
print(f"HTML salvo ({len(html)} chars)")

# Generate PDF
print("Generating PDF...")
pdf_resp = requests.post('https://api.html2pdf.app/v1/generate',
    headers={'Content-Type': 'application/json'},
    json={
        'html': html,
        'apiKey': 'HzPWrXNc5mAt0SXX6uzvDiFbAjt5WuKAobZK5AspY95mfCCkPV20wgl1xuXXk7MV',
        'format': 'A4',
        'margin': {'top': 0, 'bottom': 0, 'left': 0, 'right': 0}
    },
    timeout=30
)
print(f"PDF: {pdf_resp.status_code} | {len(pdf_resp.content)} bytes")

if pdf_resp.status_code == 200 and len(pdf_resp.content) > 1000:
    with open('c:/Users/PC/Desktop/SKILL/cronograma_financeiro.pdf', 'wb') as f:
        f.write(pdf_resp.content)
    print("PDF salvo: cronograma_financeiro.pdf")
else:
    print(f"ERRO: {pdf_resp.text[:500]}")

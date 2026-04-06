"""Generate Cronograma Executivo PDF - physical execution schedule"""
import requests

with open('c:/Users/PC/Desktop/SKILL/logo_obrasnet_small_b64.txt') as f:
    logo_b64 = f.read().strip()

def pct(v):
    return f"{v:.1f}%"

def _get_fase_mes(mes, fases):
    """Return names of phases active in a given month"""
    activas = [f["nome"] for f in fases if f["inicio"] <= mes <= f["fim"]]
    return ", ".join(activas) if activas else "-"

# ---- Execution phases (realistic LSF construction in Portugal) ----
fases = [
    {"nome": "Estaleiro e Implantacao", "inicio": 1, "fim": 1, "peso": 3, "obs": "Vedacao perimetral, WC provisorio, ligacoes provisorias, sinaletica"},
    {"nome": "Movimento de Terras", "inicio": 1, "fim": 1, "peso": 3, "obs": "Limpeza, escavacao, compactacao, nivelamento"},
    {"nome": "Fundacoes", "inicio": 1, "fim": 2, "peso": 9, "obs": "Sapatas, laje, impermeabilizacao de fundacoes, cura do betao"},
    {"nome": "Estrutura LSF", "inicio": 2, "fim": 4, "peso": 16, "obs": "Montagem perfis, paredes exteriores e interiores, contraventamento"},
    {"nome": "Cobertura", "inicio": 3, "fim": 4, "peso": 8, "obs": "Asnas, painel sandwich, rufos, caleiras, impermeabilizacao"},
    {"nome": "Impermeabilizacoes", "inicio": 3, "fim": 4, "peso": 3, "obs": "Telas, barreiras, impermeabilizacao WCs"},
    {"nome": "Caixilharias", "inicio": 5, "fim": 6, "peso": 8, "obs": "Janelas, portas exteriores, portao garagem, vedantes"},
    {"nome": "Redes Hidraulicas", "inicio": 3, "fim": 6, "peso": 6, "obs": "Abastecimento, esgotos, drenagem pluvial, ensaios"},
    {"nome": "Redes Electricas e ITED", "inicio": 4, "fim": 7, "peso": 3, "obs": "Quadro, circuitos, ATI, cabos UTP/coaxial, ensaios"},
    {"nome": "Revestimentos Interiores", "inicio": 7, "fim": 9, "peso": 14, "obs": "Pavimentos, azulejos, gesso cartonado, tectos"},
    {"nome": "Revestimentos Exteriores", "inicio": 6, "fim": 8, "peso": 5, "obs": "ETICS, pintura exterior, remates"},
    {"nome": "Carpintarias e Equipamentos", "inicio": 8, "fim": 10, "peso": 12, "obs": "WC completo, cozinha, portas interiores, moveis fixos"},
    {"nome": "Pinturas e Acabamentos Finais", "inicio": 10, "fim": 12, "peso": 10, "obs": "Pintura interior, retoques, limpeza final, vistoria"},
]

# Normalize weights
total_peso = sum(f["peso"] for f in fases)
for f in fases:
    f["peso_norm"] = round(f["peso"] / total_peso * 100, 1)
    f["duracao"] = f["fim"] - f["inicio"] + 1

# Monthly physical progress
progresso_mensal = [0] * 12
for f in fases:
    mensal = f["peso_norm"] / f["duracao"]
    for m in range(f["inicio"] - 1, f["fim"]):
        progresso_mensal[m] += mensal

# Accumulated
acumulado = []
ac = 0
for i, p in enumerate(progresso_mensal):
    ac += p
    acumulado.append(round(min(ac, 100), 1))
    progresso_mensal[i] = round(p, 1)

# ---- Build Gantt table ----
tabela_fases = ""
for i, f in enumerate(fases):
    left = (f["inicio"] - 1) / 12 * 100
    width = f["duracao"] / 12 * 100
    cor = f"hsl({i * 28}, 60%, 50%)"
    tabela_fases += f'''<tr>
        <td style="font-size:9px"><strong>{i+1}.</strong> {f["nome"]}</td>
        <td class="c">{f["peso_norm"]}%</td>
        <td class="c">{f["inicio"]}</td>
        <td class="c">{f["fim"]}</td>
        <td class="c">{f["duracao"]}</td>
        <td style="font-size:8px;color:#555">{f["obs"]}</td>
        <td class="gantt-cell"><div class="gantt-track">{f"<div class='gantt-bar' style='left:{left}%;width:{width}%;background:{cor}'></div>"}</div></td>
    </tr>\n'''

# Monthly progress table
tabela_mensal = ""
for i in range(12):
    bar_w = max(2, progresso_mensal[i] * 2.5)
    tabela_mensal += f'''<tr>
        <td class="c"><strong>Mes {i+1}</strong></td>
        <td class="r">{pct(progresso_mensal[i])}</td>
        <td class="r"><strong>{pct(acumulado[i])}</strong></td>
        <td><div class="bar" style="width:{bar_w}%"></div></td>
        <td style="font-size:8px;color:#555">{_get_fase_mes(i+1, fases)}</td>
    </tr>\n'''

# Curva S SVG
svg_w, svg_h = 500, 180
svg_points = []
for i in range(12):
    x = 40 + i * (svg_w - 80) / 11
    y = svg_h - 25 - (acumulado[i] / 100) * (svg_h - 50)
    svg_points.append(f"{x},{y}")

svg_line = " ".join(svg_points)
svg_dots = ""
svg_labels = ""
for i in range(12):
    x = 40 + i * (svg_w - 80) / 11
    y = svg_h - 25 - (acumulado[i] / 100) * (svg_h - 50)
    svg_dots += f'<circle cx="{x}" cy="{y}" r="4" fill="#4caf50" stroke="#1a2744" stroke-width="1.5"/>\n'
    if i % 2 == 0 or i == 11:
        svg_labels += f'<text x="{x}" y="{y - 10}" text-anchor="middle" font-size="8" fill="#1a2744" font-weight="600">{pct(acumulado[i])}</text>\n'

svg_grid = ""
for p in [25, 50, 75, 100]:
    gy = svg_h - 25 - (p / 100) * (svg_h - 50)
    svg_grid += f'<line x1="40" y1="{gy}" x2="{svg_w-40}" y2="{gy}" stroke="#e0e6ed" stroke-width="0.5" stroke-dasharray="3,3"/>\n'
    svg_grid += f'<text x="35" y="{gy+3}" text-anchor="end" font-size="8" fill="#999">{p}%</text>\n'

svg_xaxis = ""
for i in range(12):
    x = 40 + i * (svg_w - 80) / 11
    svg_xaxis += f'<text x="{x}" y="{svg_h-8}" text-anchor="middle" font-size="8" fill="#666">M{i+1}</text>\n'

curva_s = f'''<svg viewBox="0 0 {svg_w} {svg_h}" style="width:100%;max-width:500px">
    <rect x="40" y="5" width="{svg_w-80}" height="{svg_h-35}" fill="#f8f9fb" rx="4"/>
    {svg_grid}
    <polyline points="{svg_line}" fill="none" stroke="#4caf50" stroke-width="2.5" stroke-linejoin="round"/>
    {svg_dots}
    {svg_labels}
    {svg_xaxis}
</svg>'''

html = '''<!DOCTYPE html>
<html lang="pt"><head><meta charset="UTF-8">
<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: 'Inter', 'Helvetica Neue', Arial, sans-serif; color: #2d3436; background: #fff; padding: 0; font-size: 11px; line-height: 1.5; }
.header { background: linear-gradient(135deg, #0a2810 0%, #1a4428 50%, #246e3b 100%); color: white; padding: 28px 35px; display: flex; align-items: center; justify-content: space-between; }
.header-left { display: flex; align-items: center; gap: 20px; }
.header-logo { height: 55px; filter: brightness(1.1); }
.header-title { border-left: 2px solid rgba(255,255,255,0.3); padding-left: 20px; }
.header-title h1 { font-size: 18px; font-weight: 700; letter-spacing: 2px; margin-bottom: 2px; }
.header-title p { font-size: 11px; opacity: 0.7; font-weight: 300; letter-spacing: 1px; }
.header-ref { text-align: right; font-size: 10px; opacity: 0.8; }
.header-ref p { margin: 2px 0; }
.header-ref .ref-num { font-size: 13px; font-weight: 600; color: #81c784; }
.section { margin: 15px 35px; }
.section h2 { color: #1a4428; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px; padding-bottom: 6px; border-bottom: 2px solid #4caf50; display: inline-block; }
table { width: 100%; border-collapse: collapse; font-size: 9.5px; margin-bottom: 15px; }
thead th { background: #1a4428; color: white; padding: 8px 6px; text-align: left; font-weight: 600; font-size: 8px; text-transform: uppercase; letter-spacing: 0.5px; }
td { padding: 6px 6px; border-bottom: 1px solid #f0f2f5; }
.r { text-align: right; }
.c { text-align: center; }
.bar { height: 14px; background: linear-gradient(90deg, #81c784, #2e7d32); border-radius: 3px; min-width: 4px; }
.gantt-cell { padding: 4px 2px; width: 160px; }
.gantt-track { position: relative; height: 16px; background: #f0f2f5; border-radius: 3px; }
.gantt-bar { position: absolute; top: 2px; height: 12px; border-radius: 2px; opacity: 0.85; }
.chart-container { text-align: center; margin: 10px 0; }
.highlights { text-align: center; margin: 15px 35px; }
.highlight-box { display: inline-block; background: linear-gradient(135deg, #0a2810, #1a4428); color: white; padding: 12px 20px; border-radius: 8px; margin: 5px; text-align: center; }
.highlight-box .val { font-size: 16px; font-weight: 700; color: #81c784; }
.highlight-box .label { font-size: 9px; opacity: 0.8; }
.resumo-exec { background: #f1f8e9; border: 1px solid #c8e6c9; border-radius: 8px; padding: 15px 20px; font-size: 10px; }
.resumo-exec h3 { color: #1a4428; font-size: 11px; margin-bottom: 8px; }
.resumo-exec ul { margin-left: 15px; }
.resumo-exec li { margin: 4px 0; }
.footer { margin: 20px 35px 0 35px; padding: 15px 20px; border-top: 2px solid #1a4428; display: flex; align-items: center; justify-content: space-between; }
.footer-left { display: flex; align-items: center; gap: 12px; }
.footer-logo { height: 30px; opacity: 0.9; }
.footer-brand { font-size: 9px; color: #666; line-height: 1.5; }
.footer-brand strong { color: #1a4428; font-size: 10px; }
.footer-right { text-align: right; font-size: 9px; color: #999; line-height: 1.6; }
tr:nth-child(even) td { background: #fafbfc; }
</style></head>
<body>

<div class="header">
    <div class="header-left">
        <img src="data:image/png;base64,''' + logo_b64 + '''" class="header-logo" />
        <div class="header-title">
            <h1>CRONOGRAMA EXECUTIVO</h1>
            <p>Planeamento Fisico da Obra LSF</p>
        </div>
    </div>
    <div class="header-ref">
        <p class="ref-num">CE-2026-0006</p>
        <p>Data: 15/02/2026</p>
        <p>Ref. Orcamento: MQ-2026-0006</p>
    </div>
</div>

<div class="highlights">
    <div class="highlight-box"><div class="val">12 meses</div><div class="label">Duracao Total</div></div>
    <div class="highlight-box"><div class="val">13 fases</div><div class="label">Fases de Execucao</div></div>
    <div class="highlight-box"><div class="val">T3 - 150 m&sup2;</div><div class="label">Tipologia</div></div>
    <div class="highlight-box"><div class="val">Gama Media</div><div class="label">Nivel Acabamento</div></div>
</div>

<div class="section">
    <h2>Cronograma Gantt - Fases de Execucao</h2>
    <table>
        <thead><tr>
            <th style="width:20%">Fase</th>
            <th class="c" style="width:6%">Peso</th>
            <th class="c" style="width:6%">Inicio</th>
            <th class="c" style="width:5%">Fim</th>
            <th class="c" style="width:5%">Dur.</th>
            <th style="width:28%">Observacoes Tecnicas</th>
            <th style="width:30%">Gantt (12 meses)</th>
        </tr></thead>
        <tbody>
''' + tabela_fases + '''
        </tbody>
    </table>
</div>

<div class="section">
    <h2>Curva S - Evolucao Fisica da Obra</h2>
    <div class="chart-container">
''' + curva_s + '''
    </div>
</div>

<div class="section">
    <h2>Progresso Mensal Previsto</h2>
    <table>
        <thead><tr>
            <th class="c" style="width:8%">Mes</th>
            <th class="r" style="width:10%">% Mes</th>
            <th class="r" style="width:12%">% Acum.</th>
            <th style="width:25%">Progresso</th>
            <th style="width:45%">Actividades Principais</th>
        </tr></thead>
        <tbody>
''' + tabela_mensal + '''
        </tbody>
    </table>
</div>

<div class="section">
    <div class="resumo-exec">
        <h3>Resumo Executivo - Estrategia de Execucao</h3>
        <ul>
            <li><strong>Fase Preparatoria (Mes 1):</strong> Implantacao de estaleiro, movimento de terras e inicio das fundacoes. Periodo critico para garantir a qualidade da base.</li>
            <li><strong>Fase Estrutural (Meses 2-4):</strong> Montagem da estrutura LSF, cobertura e impermeabilizacoes. Fase mais tecnica - exige mao de obra especializada em LSF.</li>
            <li><strong>Fase de Instalacoes (Meses 3-7):</strong> Redes hidraulicas, electricas e ITED em paralelo com a estrutura. Sobreposicao planeada para optimizar prazos.</li>
            <li><strong>Fase de Acabamentos (Meses 7-10):</strong> Revestimentos, carpintarias, equipamentos de WC e cozinha. Maior volume de trabalho.</li>
            <li><strong>Fase Final (Meses 10-12):</strong> Pinturas, acabamentos finais, limpeza geral e vistoria tecnica para entrega.</li>
            <li><strong>Margem de seguranca:</strong> O cronograma inclui margens internas por fase. Possibilidade de conclusao antecipada se nao houver imprevistos climaticos.</li>
            <li><strong>Pontos criticos:</strong> Cura do betao (fundacoes), montagem LSF (requer equipa especializada), sequencia caixilharias-acabamentos.</li>
        </ul>
    </div>
</div>

<div class="footer">
    <div class="footer-left">
        <img src="data:image/png;base64,''' + logo_b64 + '''" class="footer-logo" />
        <div class="footer-brand"><strong>OBRASNET UNIP LDA</strong> | NIF: 515866989 | Alvara IMPIC 94665<br/>R Abade Faria 18, 1Dto - 2725-475 Mem Martins, Sintra<br/>www.casaslsf.com | orcamento@casaslsf.com</div>
    </div>
    <div class="footer-right">Documento gerado automaticamente<br/>&copy; 2026 OBRASNET UNIP LDA</div>
</div>
</body></html>'''

with open('c:/Users/PC/Desktop/SKILL/cronograma_executivo.html', 'w', encoding='utf-8') as f:
    f.write(html)
print(f"HTML salvo ({len(html)} chars)")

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
    with open('c:/Users/PC/Desktop/SKILL/cronograma_executivo.pdf', 'wb') as f:
        f.write(pdf_resp.content)
    print("PDF salvo: cronograma_executivo.pdf")
else:
    print(f"ERRO: {pdf_resp.text[:500]}")

"""Generate professional Mapa de Quantidade preview with ObrasNet logo"""
import json, requests

# Load sample data
with open('c:/Users/PC/Desktop/SKILL/test_orcamento.json') as f:
    data = json.load(f)

# Load logo
with open('c:/Users/PC/Desktop/SKILL/logo_obrasnet_small_b64.txt') as f:
    logo_b64 = f.read().strip()

def fmt(v):
    return f"{v:,.2f}".replace(",", " ")

# Build table rows
tabela = ''
for cat in data['categorias']:
    subtotal = sum(item['qtd'] * item['pu'] for item in cat['itens'])
    tabela += '<tr class="cat-header"><td colspan="5">' + cat["nome"] + '</td></tr>\n'
    for item in cat['itens']:
        total_item = item['qtd'] * item['pu']
        tabela += '<tr>'
        tabela += '<td>' + item["desc"] + '</td>'
        tabela += '<td class="right">' + fmt(item["qtd"]) + '</td>'
        tabela += '<td class="center">' + item["un"] + '</td>'
        tabela += '<td class="right">' + fmt(item["pu"]) + '</td>'
        tabela += '<td class="right">' + fmt(total_item) + '</td>'
        tabela += '</tr>\n'
    tabela += '<tr class="subtotal"><td colspan="4">Subtotal ' + cat["nome"] + '</td>'
    tabela += '<td class="right">' + fmt(subtotal) + ' &euro;</td></tr>\n'

total_mat = data['total_materiais']
margem = data['margem']
total = data['total']
preco_m2 = data['preco_m2']

html = '''<!DOCTYPE html>
<html lang="pt"><head><meta charset="UTF-8">
<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: 'Inter', 'Helvetica Neue', Arial, sans-serif; color: #2d3436; background: #fff; padding: 0; font-size: 11px; line-height: 1.5; }

/* HEADER */
.header {
    background: linear-gradient(135deg, #0a1628 0%, #1a2744 50%, #243b6e 100%);
    color: white;
    padding: 28px 35px;
    display: flex;
    align-items: center;
    justify-content: space-between;
}
.header-left {
    display: flex;
    align-items: center;
    gap: 20px;
}
.header-logo {
    height: 55px;
    filter: brightness(1.1);
}
.header-title {
    border-left: 2px solid rgba(255,255,255,0.3);
    padding-left: 20px;
}
.header-title h1 {
    font-size: 20px;
    font-weight: 700;
    letter-spacing: 2px;
    margin-bottom: 2px;
}
.header-title p {
    font-size: 11px;
    opacity: 0.7;
    font-weight: 300;
    letter-spacing: 1px;
}
.header-ref {
    text-align: right;
    font-size: 10px;
    opacity: 0.8;
}
.header-ref p {
    margin: 2px 0;
}
.header-ref .ref-num {
    font-size: 13px;
    font-weight: 600;
    color: #64b5f6;
}

/* INFO SECTION */
.info-section {
    display: flex;
    gap: 0;
    margin: 20px 35px 15px 35px;
    border: 1px solid #e0e6ed;
    border-radius: 8px;
    overflow: hidden;
}
.info-box {
    flex: 1;
    padding: 16px 20px;
}
.info-box:first-child {
    border-right: 1px solid #e0e6ed;
}
.info-box h3 {
    color: #1a2744;
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 1.5px;
    margin-bottom: 10px;
    padding-bottom: 6px;
    border-bottom: 2px solid #64b5f6;
    display: inline-block;
}
.info-box p {
    font-size: 11px;
    margin: 4px 0;
    color: #555;
}
.info-box p strong {
    color: #2d3436;
    min-width: 90px;
    display: inline-block;
}

/* TABLE */
.table-container {
    margin: 0 35px 15px 35px;
}
table {
    width: 100%;
    border-collapse: collapse;
    font-size: 10px;
}
thead th {
    background: #1a2744;
    color: white;
    padding: 10px 12px;
    text-align: left;
    font-weight: 600;
    font-size: 9px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}
thead th.right { text-align: right; }
thead th.center { text-align: center; }
td {
    padding: 7px 12px;
    border-bottom: 1px solid #f0f2f5;
}
.cat-header td {
    background: #eef2f7;
    font-weight: 700;
    color: #1a2744;
    font-size: 10px;
    padding: 9px 12px;
    border-bottom: 2px solid #d0d8e4;
    letter-spacing: 0.3px;
}
.subtotal td {
    background: #f8f9fb;
    font-weight: 600;
    color: #1a2744;
    border-top: 1px solid #c8d0dc;
    font-size: 10px;
}
.right { text-align: right; }
.center { text-align: center; }

/* RESUMO */
.resumo-section {
    margin: 0 35px 20px 35px;
    display: flex;
    justify-content: flex-end;
}
.resumo {
    width: 340px;
    background: linear-gradient(135deg, #0a1628 0%, #1a2744 100%);
    color: white;
    border-radius: 8px;
    padding: 20px 25px;
}
.resumo-item {
    display: flex;
    justify-content: space-between;
    padding: 6px 0;
    font-size: 11px;
    border-bottom: 1px solid rgba(255,255,255,0.08);
}
.resumo-item span:first-child {
    opacity: 0.8;
}
.resumo-total {
    display: flex;
    justify-content: space-between;
    margin-top: 10px;
    padding-top: 12px;
    border-top: 2px solid #64b5f6;
    font-size: 16px;
    font-weight: 700;
}
.resumo-total .valor {
    color: #64b5f6;
}
.resumo-m2 {
    display: flex;
    justify-content: space-between;
    margin-top: 8px;
    padding-top: 6px;
    font-size: 11px;
    opacity: 0.7;
}

/* NOTAS */
.notas {
    margin: 0 35px 15px 35px;
    padding: 15px 20px;
    background: #f8f9fb;
    border: 1px solid #e0e6ed;
    border-radius: 8px;
    font-size: 9px;
    color: #666;
}
.notas p {
    margin: 3px 0;
}
.notas strong {
    color: #444;
}

/* FOOTER */
.footer {
    margin: 20px 35px 0 35px;
    padding: 15px 20px;
    border-top: 2px solid #1a2744;
    display: flex;
    align-items: center;
    justify-content: space-between;
}
.footer-left {
    display: flex;
    align-items: center;
    gap: 12px;
}
.footer-logo {
    height: 30px;
    opacity: 0.9;
}
.footer-brand {
    font-size: 10px;
    color: #666;
    line-height: 1.6;
}
.footer-brand strong {
    color: #1a2744;
    font-size: 11px;
}
.footer-right {
    text-align: right;
    font-size: 9px;
    color: #999;
    line-height: 1.6;
}
</style></head>
<body>

<!-- HEADER -->
<div class="header">
    <div class="header-left">
        <img src="data:image/png;base64,''' + logo_b64 + '''" class="header-logo" />
        <div class="header-title">
            <h1>MAPA DE QUANTIDADE</h1>
            <p>Construcao LSF - Light Steel Frame</p>
        </div>
    </div>
    <div class="header-ref">
        <p class="ref-num">MQ-2026-0006</p>
        <p>Data: 15/02/2026</p>
        <p>Validade: 30 dias</p>
    </div>
</div>

<!-- INFO BOXES -->
<div class="info-section">
    <div class="info-box">
        <h3>Dados do Projecto</h3>
        <p><strong>Tipologia:</strong> ''' + str(data['tipologia']) + '''</p>
        <p><strong>Area bruta:</strong> ''' + str(data['area']) + ''' m&sup2;</p>
        <p><strong>Acabamento:</strong> Gama Media</p>
        <p><strong>Sistema:</strong> LSF - Light Steel Frame</p>
    </div>
    <div class="info-box">
        <h3>Dados do Cliente</h3>
        <p><strong>Nome:</strong> Joao Silva</p>
        <p><strong>Telefone:</strong> +351 912 345 678</p>
        <p><strong>Email:</strong> joao.silva@exemplo.pt</p>
    </div>
</div>

<!-- TABLE -->
<div class="table-container">
<table>
    <thead>
        <tr>
            <th style="width:45%">Descricao dos Trabalhos</th>
            <th class="right" style="width:12%">Quantidade</th>
            <th class="center" style="width:8%">Un.</th>
            <th class="right" style="width:15%">Preco Unit.</th>
            <th class="right" style="width:20%">Total</th>
        </tr>
    </thead>
    <tbody>
''' + tabela + '''
    </tbody>
</table>
</div>

<!-- RESUMO -->
<div class="resumo-section">
    <div class="resumo">
        <div class="resumo-item"><span>Materiais + Mao de Obra</span><span>''' + fmt(total_mat) + ''' &euro;</span></div>
        <div class="resumo-item"><span>Encargos e Margem (35%)</span><span>''' + fmt(margem) + ''' &euro;</span></div>
        <div class="resumo-total"><span>TOTAL</span><span class="valor">''' + fmt(total) + ''' &euro;</span></div>
        <div class="resumo-m2"><span>Preco por m&sup2;</span><span>''' + str(preco_m2) + ''' &euro;/m&sup2;</span></div>
    </div>
</div>

<!-- NOTAS -->
<div class="notas">
    <p><strong>Validade:</strong> Este mapa de quantidade tem validade de 30 dias a partir da data de emissao.</p>
    <p><strong>Notas:</strong> Valores sujeitos a confirmacao apos visita tecnica ao local da obra. IVA nao incluido (taxa em vigor).</p>
    <p><strong>Caderno de Encargos:</strong> As especificacoes tecnicas detalhadas em cada artigo fazem parte integrante deste mapa de quantidade e definem as condicoes de fornecimento e execucao dos trabalhos.</p>
    <p><strong>Garantia:</strong> 5 anos de garantia estrutural. Certificacao de qualidade LSF incluida.</p>
</div>

<!-- FOOTER -->
<div class="footer">
    <div class="footer-left">
        <img src="data:image/png;base64,''' + logo_b64 + '''" class="footer-logo" />
        <div class="footer-brand">
            <strong>ObrasNet</strong> - Especialistas em Construcao LSF<br/>
            www.obrasnet.pt | info@obrasnet.pt
        </div>
    </div>
    <div class="footer-right">
        Documento gerado automaticamente<br/>
        &copy; 2026 ObrasNet - Todos os direitos reservados
    </div>
</div>

</body></html>'''

# Save HTML
html_path = 'c:/Users/PC/Desktop/SKILL/preview_mapa_profissional.html'
with open(html_path, 'w', encoding='utf-8') as f:
    f.write(html)
print(f"HTML salvo: {html_path} ({len(html)} chars)")

# Generate PDF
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
print(f"PDF Status: {pdf_resp.status_code}")
print(f"PDF Size: {len(pdf_resp.content)} bytes")

if pdf_resp.status_code == 200 and len(pdf_resp.content) > 1000:
    pdf_path = 'c:/Users/PC/Desktop/SKILL/preview_mapa_profissional.pdf'
    with open(pdf_path, 'wb') as f:
        f.write(pdf_resp.content)
    print(f"PDF salvo: {pdf_path}")
    print("SUCESSO!")
else:
    print(f"ERRO: {pdf_resp.text[:500]}")

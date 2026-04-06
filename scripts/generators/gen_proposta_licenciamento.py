"""Generate Proposta Formal de Licenciamento PDF - Comunicação Prévia LSF"""
import requests
from datetime import datetime, timedelta

with open('c:/Users/PC/Desktop/SKILL/logo_obrasnet_small_b64.txt') as f:
    logo_b64 = f.read().strip()

# ---- Sample data for preview ----
nome_cliente = "João Silva"
localizacao = "Lisboa, Portugal"
tipologia = "T3"
area = 180
nivel = "Gama Média"
data_proposta = datetime.now().strftime("%d/%m/%Y")
validade = (datetime.now() + timedelta(days=30)).strftime("%d/%m/%Y")
ref_id = "PL-2026-0006"

# ---- Pricing logic ----
if area <= 200:
    valor_total = 10000.00
    desc_valor = "Valor fixo para projetos até 200 m²"
else:
    preco_m2 = 66.00
    valor_total = area * preco_m2
    desc_valor = f"{area} m² × {preco_m2:.2f} €/m²"

valor_adjudicacao = valor_total * 0.50
valor_entrega = valor_total * 0.50

def fmt(v):
    return f"{v:,.2f} €".replace(",", " ").replace(".", ",").replace(" ", ".")

# ---- Specialties list ----
especialidades = [
    ("Arquitetura", "Plantas, cortes, alçados à escala 1/100 e todos os elementos gráficos necessários"),
    ("Projeto de Estabilidade", "Cálculo estrutural adaptado ao sistema construtivo Light Steel Frame"),
    ("Projeto Térmico + Pré-certificado Energético", "Inclui taxa ADENE e classificação energética preliminar"),
    ("Projeto Acústico", "Conformidade com o Regulamento dos Requisitos Acústicos dos Edifícios (RRAE)"),
    ("ITED + Ficha Eletrotécnica", "Infraestruturas de telecomunicações e instalações elétricas"),
    ("Segurança Contra Incêndios (SCIE)", "Conforme Regime Jurídico de SCIE e Regulamento Técnico"),
    ("Rede de Abastecimento de Águas", "Dimensionamento e traçado da rede predial de distribuição"),
    ("Rede de Drenagem de Águas Residuais e Pluviais", "Redes de esgotos domésticos e drenagem pluvial"),
    ("Projeto de Gás", "Caso aplicável — inclui taxa de análise pela entidade competente"),
    ("Plano de Acessibilidades", "Conformidade com DL 163/2006 — acessibilidade para pessoas com mobilidade reduzida"),
    ("Plano de Gestão de RCD", "Resíduos de Construção e Demolição — conforme legislação em vigor"),
    ("Termos de Responsabilidade", "Dos autores de projeto e coordenador de projeto"),
    ("Peças Escritas e Desenhadas", "Memórias descritivas e justificativas exigidas pela Câmara Municipal"),
]

# ---- Build specialties table ----
espec_rows = ""
for i, (nome, desc) in enumerate(especialidades):
    bg = ' style="background:#f8f9fb"' if i % 2 == 0 else ''
    icon = "✓"
    espec_rows += f'''<tr{bg}>
        <td style="text-align:center;color:#2e7d32;font-weight:700;font-size:13px">{icon}</td>
        <td><strong>{nome}</strong><br/><span style="font-size:9px;color:#666">{desc}</span></td>
    </tr>\n'''

# ---- Build HTML ----
html = '''<!DOCTYPE html>
<html lang="pt"><head><meta charset="UTF-8">
<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: 'Inter', 'Helvetica Neue', Arial, sans-serif; color: #2d3436; background: #fff; font-size: 11px; line-height: 1.6; }

.header { background: linear-gradient(135deg, #0a1628 0%, #1a2744 50%, #243b6e 100%); color: white; padding: 30px 40px; display: flex; align-items: center; justify-content: space-between; }
.header-left { display: flex; align-items: center; gap: 20px; }
.header-logo { height: 55px; filter: brightness(1.1); }
.header-title { border-left: 2px solid rgba(255,255,255,0.3); padding-left: 20px; }
.header-title h1 { font-size: 17px; font-weight: 700; letter-spacing: 2px; margin-bottom: 2px; }
.header-title p { font-size: 10px; opacity: 0.7; font-weight: 300; letter-spacing: 1px; }
.header-ref { text-align: right; font-size: 10px; opacity: 0.85; }
.header-ref .ref-num { font-size: 14px; font-weight: 600; color: #6ea8fe; }
.header-ref p { margin: 2px 0; }

.content { padding: 0 40px; }

.section { margin: 18px 0; }
.section-title { color: #1a2744; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 10px; padding-bottom: 6px; border-bottom: 2px solid #1a2744; }
.section-title span { color: #6ea8fe; margin-right: 8px; }

.info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 10px; }
.info-box { background: #f8f9fb; border: 1px solid #e0e6ed; border-radius: 6px; padding: 10px 14px; }
.info-box .label { font-size: 8px; text-transform: uppercase; letter-spacing: 1px; color: #999; font-weight: 600; }
.info-box .value { font-size: 12px; font-weight: 600; color: #1a2744; margin-top: 2px; }

table.espec { width: 100%; border-collapse: collapse; margin: 10px 0; }
table.espec td { padding: 8px 10px; border-bottom: 1px solid #f0f2f5; vertical-align: top; font-size: 10px; }
table.espec td:first-child { width: 30px; }

.timeline { display: flex; gap: 15px; margin: 10px 0; }
.timeline-item { flex: 1; background: linear-gradient(135deg, #0a1628, #1a2744); color: white; border-radius: 8px; padding: 14px; text-align: center; }
.timeline-item .fase { font-size: 8px; text-transform: uppercase; letter-spacing: 1px; opacity: 0.7; }
.timeline-item .periodo { font-size: 14px; font-weight: 700; color: #6ea8fe; margin: 4px 0; }
.timeline-item .desc { font-size: 9px; opacity: 0.85; }

.valor-box { background: linear-gradient(135deg, #0a1628 0%, #1a2744 50%, #243b6e 100%); color: white; border-radius: 10px; padding: 20px 25px; margin: 12px 0; }
.valor-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.valor-header h3 { font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; }
.valor-total { font-size: 28px; font-weight: 700; color: #6ea8fe; }
.valor-desc { font-size: 10px; opacity: 0.7; margin-top: 2px; }
.valor-detail { display: flex; gap: 15px; margin-top: 12px; }
.valor-detail-item { flex: 1; background: rgba(255,255,255,0.08); border-radius: 6px; padding: 10px; }
.valor-detail-item .pct { font-size: 9px; opacity: 0.7; text-transform: uppercase; }
.valor-detail-item .amt { font-size: 14px; font-weight: 600; color: #f0c27f; margin: 2px 0; }
.valor-detail-item .when { font-size: 9px; opacity: 0.8; }

.clausula { background: #fff8f0; border-left: 3px solid #e67e22; padding: 10px 14px; margin: 8px 0; font-size: 10px; font-style: italic; color: #555; }

.exclusoes { margin: 10px 0; }
.exclusao-item { display: flex; align-items: center; gap: 8px; padding: 5px 0; font-size: 10px; border-bottom: 1px solid #f5f5f5; }
.exclusao-item .x { color: #e74c3c; font-weight: 700; font-size: 12px; }

.nota-legal { background: #f8f9fb; border: 1px solid #e0e6ed; border-radius: 6px; padding: 12px 16px; font-size: 9px; color: #666; margin: 12px 0; }
.nota-legal strong { color: #1a2744; }

.assinatura-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin: 20px 0; }
.assinatura-box { border-top: 2px solid #1a2744; padding-top: 10px; text-align: center; }
.assinatura-box .role { font-size: 10px; font-weight: 600; color: #1a2744; margin-bottom: 4px; }
.assinatura-box .name { font-size: 9px; color: #666; }
.assinatura-box .line { margin-top: 35px; border-bottom: 1px solid #ccc; margin-bottom: 5px; }
.assinatura-box .data { font-size: 8px; color: #999; }

.footer { margin: 20px 40px 0 40px; padding: 15px 0; border-top: 2px solid #1a2744; display: flex; align-items: center; justify-content: space-between; }
.footer-left { display: flex; align-items: center; gap: 12px; }
.footer-logo { height: 30px; opacity: 0.9; }
.footer-brand { font-size: 9px; color: #666; line-height: 1.5; }
.footer-brand strong { color: #1a2744; font-size: 10px; }
.footer-right { text-align: right; font-size: 9px; color: #999; line-height: 1.6; }

.page-break { page-break-before: always; }
</style></head>
<body>

<div class="header">
    <div class="header-left">
        <img src="data:image/png;base64,''' + logo_b64 + '''" class="header-logo" />
        <div class="header-title">
            <h1>PROPOSTA DE LICENCIAMENTO</h1>
            <p>Comunicação Prévia — Moradia Unifamiliar LSF</p>
        </div>
    </div>
    <div class="header-ref">
        <p class="ref-num">''' + ref_id + '''</p>
        <p>Data: ''' + data_proposta + '''</p>
        <p>Validade: ''' + validade + '''</p>
    </div>
</div>

<div class="content">

<!-- ENTIDADE PROPONENTE -->
<div class="section">
    <div class="section-title"><span>&#9670;</span> Entidade Proponente</div>
    <div style="background:linear-gradient(135deg,#0a1628 0%,#1a2744 50%,#243b6e 100%);border-radius:10px;padding:22px 28px;color:white;margin:8px 0">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;padding-bottom:14px;border-bottom:1px solid rgba(255,255,255,0.15)">
            <div>
                <div style="font-size:17px;font-weight:700;letter-spacing:1.5px">OBRASNET UNIP LDA</div>
                <div style="font-size:9px;opacity:0.55;margin-top:3px;letter-spacing:0.5px">Construção em Light Steel Frame</div>
            </div>
            <div style="text-align:right">
                <div style="font-size:8px;text-transform:uppercase;letter-spacing:1px;opacity:0.5;font-weight:600">NIF / NIPC</div>
                <div style="font-size:15px;font-weight:700;color:#6ea8fe;margin-top:2px">515 866 989</div>
            </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px">
            <div>
                <div style="font-size:8px;text-transform:uppercase;letter-spacing:1px;opacity:0.5;font-weight:600">Alvará IMPIC</div>
                <div style="font-size:12px;font-weight:600;margin-top:3px;color:#f0c27f">94665 — PAR</div>
            </div>
            <div style="grid-column:span 2">
                <div style="font-size:8px;text-transform:uppercase;letter-spacing:1px;opacity:0.5;font-weight:600">Sede</div>
                <div style="font-size:11px;font-weight:500;margin-top:3px">R. Abade Faria 18, 1.º Dto — 2725-475 Mem Martins, Sintra</div>
            </div>
            <div>
                <div style="font-size:8px;text-transform:uppercase;letter-spacing:1px;opacity:0.5;font-weight:600">Concelho / Distrito</div>
                <div style="font-size:11px;font-weight:500;margin-top:3px">Sintra / Lisboa</div>
            </div>
            <div>
                <div style="font-size:8px;text-transform:uppercase;letter-spacing:1px;opacity:0.5;font-weight:600">Website</div>
                <div style="font-size:11px;font-weight:500;margin-top:3px;color:#6ea8fe">www.casaslsf.com</div>
            </div>
            <div>
                <div style="font-size:8px;text-transform:uppercase;letter-spacing:1px;opacity:0.5;font-weight:600">Contacto</div>
                <div style="font-size:11px;font-weight:500;margin-top:3px">orcamento@casaslsf.com</div>
                <div style="font-size:10px;font-weight:500;margin-top:1px;opacity:0.85">+351 930 423 456</div>
            </div>
        </div>
    </div>
</div>

<!-- 1. IDENTIFICAÇÃO DO PROJETO -->
<div class="section">
    <div class="section-title"><span>01</span> Identificação do Projeto</div>
    <div class="info-grid">
        <div class="info-box">
            <div class="label">Cliente</div>
            <div class="value">''' + nome_cliente + '''</div>
        </div>
        <div class="info-box">
            <div class="label">Localização do Terreno</div>
            <div class="value">''' + localizacao + '''</div>
        </div>
        <div class="info-box">
            <div class="label">Tipologia</div>
            <div class="value">Moradia Unifamiliar ''' + tipologia + '''</div>
        </div>
        <div class="info-box">
            <div class="label">Área Estimada de Construção</div>
            <div class="value">''' + str(area) + ''' m²</div>
        </div>
    </div>
</div>

<!-- 2. OBJETO DA PROPOSTA -->
<div class="section">
    <div class="section-title"><span>02</span> Objeto da Proposta</div>
    <p style="margin-bottom:8px;font-size:10px;color:#555">Elaboração de Projetos de Licenciamento em regime de <strong>Comunicação Prévia</strong>, conforme o Regime Jurídico da Urbanização e Edificação (RJUE), incluindo todas as especialidades obrigatórias:</p>
    <table class="espec">
''' + espec_rows + '''
    </table>
</div>

<!-- 3. PRAZO DE EXECUÇÃO -->
<div class="section">
    <div class="section-title"><span>03</span> Prazo de Execução</div>
    <div class="timeline">
        <div class="timeline-item">
            <div class="fase">Fase 1</div>
            <div class="periodo">2 meses</div>
            <div class="desc">Projeto de Arquitetura<br/>Plantas, cortes e alçados</div>
        </div>
        <div class="timeline-item">
            <div class="fase">Fase 2</div>
            <div class="periodo">2 meses</div>
            <div class="desc">Projetos de Especialidades<br/>Todas as 13 especialidades</div>
        </div>
        <div class="timeline-item" style="background:linear-gradient(135deg,#1a4428,#246e3b)">
            <div class="fase">Total</div>
            <div class="periodo" style="color:#81c784">4-5 meses</div>
            <div class="desc">Processo completo pronto<br/>para submissão na Câmara</div>
        </div>
    </div>
    <div class="nota-legal">
        <strong>Nota:</strong> O prazo poderá variar consoante pedidos de esclarecimento ou elementos adicionais por parte da Câmara Municipal. Após submissão, o prazo de análise pela Câmara Municipal é da sua exclusiva responsabilidade.
    </div>
</div>

<!-- PAGE BREAK before fees -->
<div class="page-break"></div>

<!-- Repeat header on page 2 -->
<div class="header" style="margin-bottom:0">
    <div class="header-left">
        <img src="data:image/png;base64,''' + logo_b64 + '''" class="header-logo" />
        <div class="header-title">
            <h1>PROPOSTA DE LICENCIAMENTO</h1>
            <p>Comunicação Prévia — Moradia Unifamiliar LSF</p>
        </div>
    </div>
    <div class="header-ref">
        <p class="ref-num">''' + ref_id + '''</p>
        <p>Página 2/2</p>
    </div>
</div>

<div class="content">

<!-- 4. HONORÁRIOS -->
<div class="section">
    <div class="section-title"><span>04</span> Honorários</div>
    <div class="valor-box">
        <div class="valor-header">
            <div>
                <h3>Investimento Total</h3>
                <div class="valor-desc">''' + desc_valor + ''' · Valores sem IVA</div>
            </div>
            <div class="valor-total">''' + fmt(valor_total) + '''</div>
        </div>
        <div class="valor-detail">
            <div class="valor-detail-item">
                <div class="pct">50% — Adjudicação</div>
                <div class="amt">''' + fmt(valor_adjudicacao) + '''</div>
                <div class="when">Pagamento na assinatura do contrato</div>
            </div>
            <div class="valor-detail-item">
                <div class="pct">50% — Entrega</div>
                <div class="amt">''' + fmt(valor_entrega) + '''</div>
                <div class="when">Na entrega do processo completo</div>
            </div>
        </div>
    </div>
</div>

<!-- 5. CONDIÇÕES DE PAGAMENTO -->
<div class="section">
    <div class="section-title"><span>05</span> Condições de Pagamento</div>
    <div class="clausula">
        "A submissão do processo junto da Câmara Municipal apenas será efetuada após liquidação integral dos honorários acordados no presente documento."
    </div>
    <div class="clausula">
        "A responsabilidade por eventuais pedidos de elementos adicionais por parte da Câmara Municipal não invalida o pagamento integral dos honorários relativos ao desenvolvimento técnico contratado."
    </div>
    <div class="nota-legal">
        <strong>Importante:</strong> Os valores apresentados não incluem IVA à taxa legal em vigor. A faturação será emitida nos termos da legislação fiscal aplicável.
    </div>
</div>

<!-- 6. EXCLUSÕES -->
<div class="section">
    <div class="section-title"><span>06</span> Exclusões</div>
    <p style="font-size:10px;color:#555;margin-bottom:8px">Os seguintes itens <strong>não estão incluídos</strong> na presente proposta:</p>
    <div class="exclusoes">
        <div class="exclusao-item"><span class="x">✕</span> Taxas camarárias (urbanísticas e de compensação)</div>
        <div class="exclusao-item"><span class="x">✕</span> Taxas de entidades externas (ADENE, operadores telecomunicações, etc.)</div>
        <div class="exclusao-item"><span class="x">✕</span> Levantamento topográfico (caso não exista ou esteja desatualizado)</div>
        <div class="exclusao-item"><span class="x">✕</span> Estudo geotécnico / sondagens</div>
        <div class="exclusao-item"><span class="x">✕</span> Fiscalização de obra</div>
        <div class="exclusao-item"><span class="x">✕</span> PSS — Plano de Segurança e Saúde em fase de obra</div>
    </div>
</div>

<!-- 7. VALIDADE -->
<div class="section">
    <div class="section-title"><span>07</span> Validade da Proposta</div>
    <div class="nota-legal">
        A presente proposta é válida por <strong>30 dias</strong> a contar da data de emissão (''' + data_proposta + '''). Após este período, os valores e condições apresentados poderão ser revistos. A aceitação da proposta deverá ser formalizada por escrito.
    </div>
</div>

<!-- 8. ASSINATURAS -->
<div class="section">
    <div class="section-title"><span>08</span> Aceitação e Assinatura</div>
    <p style="font-size:10px;color:#555;margin-bottom:15px">Ao assinar o presente documento, ambas as partes declaram aceitar as condições aqui estabelecidas.</p>
    <div class="assinatura-grid">
        <div class="assinatura-box">
            <div class="role">Pelo Prestador de Serviços</div>
            <div class="name">OBRASNET UNIP LDA</div>
            <div class="line"></div>
            <div class="data">Data: ____/____/________</div>
        </div>
        <div class="assinatura-box">
            <div class="role">Pelo Cliente</div>
            <div class="name">''' + nome_cliente + '''</div>
            <div class="line"></div>
            <div class="data">Data: ____/____/________</div>
        </div>
    </div>
</div>

</div><!-- /content -->

<div class="footer">
    <div class="footer-left">
        <img src="data:image/png;base64,''' + logo_b64 + '''" class="footer-logo" />
        <div class="footer-brand"><strong>OBRASNET UNIP LDA</strong> | NIF: 515866989 | Alvará IMPIC 94665<br/>R Abade Faria 18, 1Dto - 2725-475 Mem Martins, Sintra<br/>www.casaslsf.com | orcamento@casaslsf.com</div>
    </div>
    <div class="footer-right">Documento gerado automaticamente<br/>&copy; 2026 OBRASNET UNIP LDA</div>
</div>

</body></html>'''

# Save HTML
with open('c:/Users/PC/Desktop/SKILL/proposta_licenciamento.html', 'w', encoding='utf-8') as f:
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
        'margin': {'top': 5, 'bottom': 15, 'left': 0, 'right': 0}
    },
    timeout=30
)
print(f"PDF: {pdf_resp.status_code} | {len(pdf_resp.content)} bytes")

if pdf_resp.status_code == 200 and len(pdf_resp.content) > 1000:
    with open('c:/Users/PC/Desktop/SKILL/proposta_licenciamento.pdf', 'wb') as f:
        f.write(pdf_resp.content)
    print("PDF salvo: proposta_licenciamento.pdf")
else:
    print(f"ERRO: {pdf_resp.text[:500]}")

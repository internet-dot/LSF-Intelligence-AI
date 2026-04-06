"""Bulk update all 222 articles with SEO fields: search_intent, meta optimization, FAQ, read_time."""
import json
import re
import sys
import io
import time
from urllib.request import Request, urlopen
from urllib.error import HTTPError

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

API = "https://casas-lsf-backend.dy3pb5.easypanel.host"


def classify_search_intent(slug: str, titulo: str, categoria: str) -> str:
    """Classify article search intent based on slug, title and category."""
    s = (slug + " " + titulo).lower()

    # Transactional: ready to buy/hire
    if any(k in s for k in [
        'simulador', 'orcamento', 'orçamento', 'empresa',
        'comprar', 'contratar', 'chave-na-mao',
        'kit-garagem', 'encomend',
    ]):
        return "transacional"

    # Commercial: comparing, evaluating
    if any(k in s for k in [
        'preco', 'preço', 'custo', 'quanto-custa',
        'melhor', 'vs', 'diferenca', 'comparar',
        'financ', 'credito', 'crédito', 'spread',
        'vantagens-e-desvantagens', 'problemas',
    ]):
        return "comercial"

    if categoria in ['precos-construcao', 'credito-habitacao']:
        return "comercial"

    # Informational: learning, researching
    return "informacional"


def optimize_meta_title(titulo: str) -> str:
    """Optimize meta title to max 60 chars."""
    base = titulo.strip()
    suffix = " | Casas LSF"

    if len(base + suffix) <= 60:
        return base + suffix

    # Truncate base to fit
    max_base = 60 - len(suffix)
    if len(base) > max_base:
        # Try to cut at last word boundary
        truncated = base[:max_base]
        last_space = truncated.rfind(' ')
        if last_space > max_base * 0.6:
            truncated = truncated[:last_space]
        return truncated.rstrip('.,;:-') + suffix

    return base + suffix


def optimize_meta_description(resumo: str, titulo: str) -> str:
    """Optimize meta description to max 155 chars with CTA."""
    if not resumo or len(resumo) < 30:
        # Generate from title
        return f"Descubra tudo sobre {titulo.lower()[:80]}. Guia completo com precos e dicas para Portugal."[:155]

    # Clean and truncate
    desc = re.sub(r'<[^>]+>', '', resumo)
    desc = re.sub(r'\s+', ' ', desc).strip()

    if len(desc) <= 155:
        return desc

    # Cut at last sentence or word
    truncated = desc[:152]
    last_period = truncated.rfind('.')
    if last_period > 100:
        return truncated[:last_period + 1]

    last_space = truncated.rfind(' ')
    if last_space > 120:
        return truncated[:last_space] + "..."

    return truncated + "..."


def compute_read_time(html: str) -> int:
    """Compute read time in minutes from HTML content."""
    text = re.sub(r'<[^>]+>', ' ', html)
    words = len(text.split())
    return max(3, round(words / 200))


def generate_faqs(slug: str, titulo: str, categoria: str, resumo: str) -> list:
    """Generate 4-6 FAQ items based on article topic."""
    s = (slug + " " + titulo).lower()
    faqs = []

    # Category-specific FAQs
    if categoria == "construcao-lsf" or 'lsf' in s:
        faqs.extend([
            {"pergunta": "O que e a construcao LSF?", "resposta": "LSF (Light Steel Framing) e um sistema construtivo que utiliza perfis de aco galvanizado leve para criar a estrutura de edificios. E mais rapido, leve e eficiente que a construcao tradicional em alvenaria."},
            {"pergunta": "Quanto tempo demora a construir uma casa em LSF?", "resposta": "Uma casa em LSF demora tipicamente entre 4 a 6 meses a construir, dependendo da dimensao e complexidade do projeto. Este prazo e cerca de 3 vezes mais rapido que a construcao tradicional."},
            {"pergunta": "As casas LSF sao seguras contra sismos?", "resposta": "Sim. As casas LSF sao altamente resistentes a sismos devido a flexibilidade e leveza da estrutura em aco galvanizado, que absorve e distribui as forcas sismicas de forma eficaz."},
            {"pergunta": "Qual e a durabilidade de uma casa LSF?", "resposta": "Uma casa LSF bem construida tem uma durabilidade superior a 50 anos. O aco galvanizado e resistente a corrosao, insetos e humidade, garantindo longevidade."},
        ])

    elif categoria == "precos-construcao" or any(k in s for k in ['preco', 'custo', 'quanto']):
        faqs.extend([
            {"pergunta": "Quanto custa construir uma casa em LSF em Portugal?", "resposta": "O preco medio de construcao em LSF em Portugal varia entre 1.100 e 1.800 euros por metro quadrado, dependendo dos acabamentos, localizacao e complexidade do projeto."},
            {"pergunta": "A construcao em LSF e mais barata que a tradicional?", "resposta": "Sim, a construcao em LSF pode ser ate 35% mais economica que a construcao tradicional em alvenaria, considerando o custo total incluindo prazos reduzidos e menor desperdicio de materiais."},
            {"pergunta": "O que esta incluido no preco por m2 de uma casa LSF?", "resposta": "O preco por m2 inclui tipicamente a estrutura em aco, isolamento termico e acustico, revestimentos interiores e exteriores, canalizacoes, eletricidade e acabamentos basicos."},
            {"pergunta": "Como obter um orcamento para construcao LSF?", "resposta": "Pode obter um orcamento gratuito atraves do nosso simulador online em casaslsf.com/simulador, onde recebera uma estimativa detalhada em menos de 2 minutos."},
        ])

    elif categoria == "casas-modulares" or 'modular' in s:
        faqs.extend([
            {"pergunta": "O que sao casas modulares?", "resposta": "Casas modulares sao habitacoes construidas em fabrica atraves de modulos pre-fabricados que sao depois transportados e montados no terreno. Oferecem rapidez de construcao e controlo de qualidade."},
            {"pergunta": "As casas modulares precisam de licenca?", "resposta": "Sim, as casas modulares permanentes precisam de licenca de construcao, tal como qualquer outra habitacao. O processo de licenciamento segue as mesmas regras da construcao tradicional."},
            {"pergunta": "Quanto custa uma casa modular em Portugal?", "resposta": "O preco de uma casa modular em Portugal varia entre 800 e 1.500 euros por m2, dependendo do tipo de modulo, acabamentos e empresa construtora."},
            {"pergunta": "Os bancos financiam casas modulares?", "resposta": "Sim, a maioria dos bancos portugueses ja oferece credito habitacao para casas modulares, desde que cumpram os requisitos de licenciamento e estejam assentes em terreno proprio."},
        ])

    elif categoria == "credito-habitacao" or any(k in s for k in ['credito', 'financ']):
        faqs.extend([
            {"pergunta": "Os bancos financiam construcao em LSF?", "resposta": "Sim, a maioria dos bancos portugueses financia construcao em LSF. O processo e similar ao credito para construcao tradicional, exigindo projeto aprovado e licenca de construcao."},
            {"pergunta": "Qual e o spread medio para credito habitacao LSF?", "resposta": "O spread medio para credito habitacao em Portugal situa-se entre 0,9% e 1,5%, variando conforme o banco, perfil do cliente e montante financiado."},
            {"pergunta": "Que documentos preciso para pedir credito habitacao?", "resposta": "Precisa de identificacao, comprovativos de rendimento (ultimos 3 recibos e IRS), projeto de arquitetura aprovado, licenca de construcao e orcamento detalhado da obra."},
            {"pergunta": "Quanto financiamento consigo para construcao?", "resposta": "Os bancos financiam tipicamente entre 80% e 90% do valor de avaliacao do imovel. Para construcao, o financiamento e libertado em tranches conforme o avanco da obra."},
        ])

    elif categoria == "icf-plastbau" or 'icf' in s:
        faqs.extend([
            {"pergunta": "O que e o sistema ICF?", "resposta": "ICF (Insulated Concrete Forms) e um sistema construtivo que utiliza blocos de poliestireno expandido como cofragem permanente, preenchidos com betao armado. Oferece excelente isolamento termico."},
            {"pergunta": "Qual e o preco de construcao em ICF por m2?", "resposta": "O preco de construcao em ICF em Portugal varia entre 1.200 e 2.000 euros por m2, sendo geralmente mais caro que LSF mas com superior isolamento termico."},
            {"pergunta": "ICF ou LSF: qual e melhor?", "resposta": "Depende do projeto. O LSF e mais rapido e economico; o ICF oferece melhor isolamento termico e massa termica. A construcao mista ICF+LSF combina o melhor de ambos os sistemas."},
            {"pergunta": "O sistema ICF e usado em Portugal?", "resposta": "Sim, o ICF (nomeadamente o sistema Plastbau) esta a crescer em Portugal, especialmente em projetos que priorizam eficiencia energetica e casas passivas."},
        ])

    elif categoria == "telhados-coberturas" or any(k in s for k in ['telhado', 'cobertura']):
        faqs.extend([
            {"pergunta": "Quanto custa um telhado em LSF?", "resposta": "O custo de um telhado em LSF varia entre 80 e 150 euros por m2, dependendo do tipo de cobertura (telha ceramica, sandwich, etc.) e da complexidade da estrutura."},
            {"pergunta": "Qual e o melhor tipo de telhado para uma casa LSF?", "resposta": "Os telhados mais comuns em casas LSF sao com painel sandwich (mais economico) ou telha ceramica sobre estrutura de aco (mais estetico). A escolha depende do orcamento e preferencia."},
            {"pergunta": "O telhado sandwich e bom?", "resposta": "Sim, o painel sandwich oferece bom isolamento termico e acustico, e rapido de instalar e tem boa durabilidade. E a opcao mais economica para coberturas em construcao LSF."},
            {"pergunta": "Quanto tempo dura um telhado em estrutura metalica?", "resposta": "Um telhado com estrutura metalica em aco galvanizado tem durabilidade superior a 50 anos, sendo mais resistente que a madeira a insetos, humidade e incendio."},
        ])

    elif categoria == "terrenos-licencas" or any(k in s for k in ['terreno', 'licen']):
        faqs.extend([
            {"pergunta": "Que tipo de terreno preciso para construir em LSF?", "resposta": "Precisa de um terreno urbano ou urbanizavel com viabilidade de construcao confirmada pela Camara Municipal. Terrenos rusticos podem necessitar de processo de urbanizacao previo."},
            {"pergunta": "Preciso de licenca para construir em LSF?", "resposta": "Sim, a construcao em LSF requer licenca de construcao emitida pela Camara Municipal, tal como qualquer outra construcao permanente. O processo inclui projeto de arquitetura e especialidades."},
            {"pergunta": "Quanto tempo demora o licenciamento?", "resposta": "O processo de licenciamento em Portugal demora tipicamente entre 3 a 12 meses, dependendo da Camara Municipal, complexidade do projeto e eventuais condicionantes urbanisticas."},
            {"pergunta": "Quanto custa o licenciamento de uma moradia?", "resposta": "Os custos de licenciamento incluem taxas camararias (variavel por municipio), projeto de arquitetura (3.000-8.000 euros) e projetos de especialidades (2.000-5.000 euros)."},
        ])

    elif categoria == "remodelacao" or any(k in s for k in ['remodela', 'renova', 'demoli']):
        faqs.extend([
            {"pergunta": "Quanto custa remodelar uma casa em Portugal?", "resposta": "O custo de remodelacao varia entre 400 e 1.200 euros por m2, dependendo da extensao das obras, qualidade dos acabamentos e localizacao do imovel."},
            {"pergunta": "Preciso de licenca para remodelar?", "resposta": "Depende da extensao das obras. Alteracoes estruturais ou de fachada requerem licenca camararia. Obras interiores sem alteracao de estrutura geralmente necessitam apenas de comunicacao previa."},
            {"pergunta": "Quanto tempo demora uma remodelacao?", "resposta": "Uma remodelacao completa de um apartamento demora tipicamente entre 2 a 4 meses. Remodelacoes parciais (cozinha ou casa de banho) podem demorar 2 a 6 semanas."},
            {"pergunta": "Vale a pena remodelar ou construir de novo?", "resposta": "Depende do estado do imovel. Se os custos de remodelacao ultrapassarem 60-70% do valor de construcao nova, geralmente compensa demolir e construir de raiz, especialmente em LSF."},
        ])

    elif categoria == "pavilhoes-garagens" or any(k in s for k in ['pavilh', 'garagem', 'anexo']):
        faqs.extend([
            {"pergunta": "Quanto custa um pavilhao pre-fabricado?", "resposta": "O preco de um pavilhao pre-fabricado em Portugal varia entre 150 e 500 euros por m2, dependendo do tamanho, materiais e acabamentos necessarios."},
            {"pergunta": "Preciso de licenca para construir uma garagem?", "resposta": "Garagens com area superior a 30m2 ou que alterem a volumetria do edificio requerem licenca camararia. Estruturas amovíveis menores podem necessitar apenas de comunicacao previa."},
            {"pergunta": "Quanto custa uma garagem modular?", "resposta": "Uma garagem modular pre-fabricada para 1 carro custa entre 3.000 e 8.000 euros. Para 2 carros, o preco sobe para 6.000 a 15.000 euros, dependendo dos materiais e acabamentos."},
            {"pergunta": "Qual e o melhor material para um pavilhao?", "resposta": "Para pavilhoes, a estrutura metalica com painel sandwich e a opcao mais popular por oferecer boa relacao custo-beneficio, rapidez de montagem e durabilidade."},
        ])

    else:
        # Generic construction FAQs
        faqs.extend([
            {"pergunta": "O que e a construcao LSF?", "resposta": "LSF (Light Steel Framing) e um sistema construtivo moderno que utiliza perfis de aco galvanizado leve. Oferece construcao mais rapida, economica e sustentavel comparada com metodos tradicionais."},
            {"pergunta": "Quanto custa construir uma casa em Portugal?", "resposta": "O custo medio de construcao em Portugal varia entre 1.000 e 2.000 euros por m2, dependendo do metodo construtivo, acabamentos e localizacao. A construcao LSF situa-se na faixa dos 1.100-1.800 euros/m2."},
            {"pergunta": "Qual e o metodo construtivo mais economico?", "resposta": "A construcao em LSF e considerada um dos metodos mais economicos em Portugal, podendo ser ate 35% mais barata que a alvenaria tradicional quando se consideram todos os custos incluindo prazo de obra."},
            {"pergunta": "Como comecar a construir a minha casa?", "resposta": "O primeiro passo e adquirir um terreno com viabilidade de construcao e contratar um arquiteto para o projeto. Use o nosso simulador em casaslsf.com/simulador para obter uma estimativa de custos gratuita."},
        ])

    return faqs[:5]  # Max 5 FAQs


# === MAIN ===

# Step 1: Run migration first
print("=== PASSO 1: Executar migracao DB ===")
try:
    req = Request(
        f"{API}/api/migrate-seo",
        data=b"",
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    resp = urlopen(req)
    result = json.loads(resp.read().decode())
    print(f"Migracao: {result['message']}")
    for r in result.get('results', []):
        print(f"  {r['status']}: {r['sql'][:60]}")
except HTTPError as e:
    body = e.read().decode()
    print(f"ERRO migracao ({e.code}): {body[:200]}")
    print("Continuando mesmo assim...")
except Exception as e:
    print(f"ERRO: {e}")
    print("Continuando mesmo assim...")

print()

# Step 2: Fetch all articles
print("=== PASSO 2: Buscar todos os artigos ===")
all_artigos = []
page = 1
while True:
    resp = urlopen(f"{API}/api/artigos/?pagina={page}&por_pagina=50")
    data = json.loads(resp.read().decode())
    all_artigos.extend(data["artigos"])
    if len(all_artigos) >= data["total"]:
        break
    page += 1

print(f"Total artigos: {len(all_artigos)}\n")

# Step 3: Process and update each article
print("=== PASSO 3: Atualizar artigos ===")
success = 0
errors = 0

for i, artigo in enumerate(all_artigos, 1):
    slug = artigo["slug"]
    titulo = artigo["titulo"]
    categoria = artigo.get("categoria", "")
    resumo = artigo.get("resumo", "") or ""

    # Get full article for content
    try:
        resp = urlopen(f"{API}/api/artigos/{slug}")
        full = json.loads(resp.read().decode())
    except Exception:
        print(f"  {i:>3}. ERRO ao ler: {slug[:60]}")
        errors += 1
        continue

    conteudo = full.get("conteudo_html", "")

    # Compute updates
    search_intent = classify_search_intent(slug, titulo, categoria)
    meta_title = optimize_meta_title(titulo)
    meta_description = optimize_meta_description(resumo, titulo)
    read_time = compute_read_time(conteudo)
    faqs = generate_faqs(slug, titulo, categoria, resumo)

    payload = {
        "search_intent": search_intent,
        "meta_title": meta_title,
        "meta_description": meta_description,
        "read_time_minutes": read_time,
        "faq_json": faqs,
    }

    data_bytes = json.dumps(payload).encode("utf-8")
    req = Request(
        f"{API}/api/artigos/{artigo['id']}",
        data=data_bytes,
        headers={"Content-Type": "application/json"},
        method="PUT",
    )
    try:
        urlopen(req)
        intent_icon = {"transacional": "T", "comercial": "C", "informacional": "I"}.get(search_intent, "?")
        print(f"  {i:>3}. [{intent_icon}] OK: {slug[:60]:60s} ({read_time}min, {len(faqs)} FAQs)")
        success += 1
    except HTTPError as e:
        body = e.read().decode()
        print(f"  {i:>3}. ERRO ({e.code}): {slug[:60]} - {body[:100]}")
        errors += 1

    # Rate limiting
    if i % 20 == 0:
        time.sleep(0.5)

print(f"\n{'='*60}")
print(f"Bulk SEO update concluido!")
print(f"  Atualizados: {success}")
print(f"  Erros: {errors}")

# Summary
intents = {"transacional": 0, "comercial": 0, "informacional": 0}
for a in all_artigos:
    intent = classify_search_intent(a["slug"], a["titulo"], a.get("categoria", ""))
    intents[intent] = intents.get(intent, 0) + 1

print(f"\nDistribuicao por intencao de busca:")
for intent, count in sorted(intents.items(), key=lambda x: x[1], reverse=True):
    print(f"  {intent:15s}: {count:>3} artigos")

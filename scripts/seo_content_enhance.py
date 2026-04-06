"""Enhance HTML content of all articles: fix heading hierarchy, lazy images, clean HTML."""
import json
import re
import sys
import io
import time
from urllib.request import Request, urlopen
from urllib.error import HTTPError

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

API = "https://casas-lsf-backend.dy3pb5.easypanel.host"


def fix_heading_hierarchy(html: str) -> str:
    """Remove H1 inside content (page already has H1 from title) and fix hierarchy."""
    # Convert H1 inside content to H2
    html = re.sub(r'<h1([^>]*)>', r'<h2\1>', html)
    html = re.sub(r'</h1>', '</h2>', html)
    return html


def add_lazy_loading(html: str) -> str:
    """Add loading='lazy' to img tags that don't have it."""
    def add_lazy(match):
        tag = match.group(0)
        if 'loading=' in tag:
            return tag
        # Add loading="lazy" before the closing >
        return tag[:-1] + ' loading="lazy">'

    html = re.sub(r'<img\s[^>]+>', add_lazy, html)
    return html


def add_alt_to_images(html: str, titulo: str) -> str:
    """Add descriptive alt text to images without alt."""
    count = [0]

    def fix_alt(match):
        tag = match.group(0)
        # Already has non-empty alt
        if re.search(r'alt="[^"]+', tag):
            return tag
        count[0] += 1
        alt_text = f"{titulo} - imagem {count[0]}"
        if 'alt=""' in tag:
            return tag.replace('alt=""', f'alt="{alt_text}"')
        if 'alt=' not in tag:
            return tag[:-1] + f' alt="{alt_text}">'
        return tag

    return re.sub(r'<img\s[^>]+>', fix_alt, html)


def break_long_paragraphs(html: str) -> str:
    """Break paragraphs longer than 500 chars into smaller ones."""
    def split_p(match):
        content = match.group(1)
        if len(content) < 500:
            return match.group(0)

        # Try to split at sentence boundaries (. followed by space and uppercase)
        sentences = re.split(r'(?<=\.)\s+(?=[A-ZÀ-Ú])', content)
        if len(sentences) < 2:
            return match.group(0)

        # Group sentences into chunks of ~300 chars
        chunks = []
        current = []
        current_len = 0
        for sent in sentences:
            current.append(sent)
            current_len += len(sent)
            if current_len > 250 and len(current) >= 1:
                chunks.append(' '.join(current))
                current = []
                current_len = 0
        if current:
            chunks.append(' '.join(current))

        if len(chunks) < 2:
            return match.group(0)

        return ''.join(f'<p>{chunk}</p>' for chunk in chunks)

    return re.sub(r'<p>(.+?)</p>', split_p, html, flags=re.DOTALL)


def clean_empty_elements(html: str) -> str:
    """Remove empty paragraphs, headings, and excessive whitespace."""
    html = re.sub(r'<p>\s*&nbsp;\s*</p>', '', html)
    html = re.sub(r'<p>\s*</p>', '', html)
    html = re.sub(r'<h[2-6]>\s*</h[2-6]>', '', html)
    html = re.sub(r'<div>\s*</div>', '', html)
    html = re.sub(r'\n{3,}', '\n\n', html)
    return html.strip()


def convert_absolute_to_relative(html: str) -> str:
    """Convert absolute internal links to relative."""
    # casaslsf.com links
    html = re.sub(r'https?://(?:www\.)?casaslsf\.com/', '/', html)
    # obrasnet links
    html = re.sub(r'https?://(?:www\.)?obrasnet\.pt/', '/', html)
    return html


def enhance_content(html: str, titulo: str) -> tuple:
    """Apply all enhancements and return (new_html, changes_list)."""
    if not html:
        return html, []

    changes = []
    original = html

    # 1. Fix heading hierarchy
    html = fix_heading_hierarchy(html)
    if html != original:
        changes.append("h1->h2")
    prev = html

    # 2. Add lazy loading to images
    html = add_lazy_loading(html)
    if html != prev:
        changes.append("lazy-img")
    prev = html

    # 3. Add alt text to images
    html = add_alt_to_images(html, titulo)
    if html != prev:
        changes.append("alt-img")
    prev = html

    # 4. Break long paragraphs
    html = break_long_paragraphs(html)
    if html != prev:
        changes.append("break-p")
    prev = html

    # 5. Clean empty elements
    html = clean_empty_elements(html)
    if html != prev:
        changes.append("clean")
    prev = html

    # 6. Convert absolute links
    html = convert_absolute_to_relative(html)
    if html != prev:
        changes.append("rel-links")

    return html, changes


# === MAIN ===

print("=== SEO Content Enhancement Script ===\n")

# Fetch all articles
print("Fetching articles...")
all_artigos = []
page = 1
while True:
    resp = urlopen(f"{API}/api/artigos/?pagina={page}&por_pagina=50")
    data = json.loads(resp.read().decode())
    all_artigos.extend(data["artigos"])
    if len(all_artigos) >= data["total"]:
        break
    page += 1

print(f"Total: {len(all_artigos)} artigos\n")

# Process each article
updated = 0
skipped = 0
errors = 0

for i, artigo in enumerate(all_artigos, 1):
    slug = artigo["slug"]
    titulo = artigo["titulo"]

    # Get full content
    try:
        resp = urlopen(f"{API}/api/artigos/{slug}")
        full = json.loads(resp.read().decode())
    except Exception:
        print(f"  {i:>3}. ERRO ao ler: {slug[:60]}")
        errors += 1
        continue

    conteudo = full.get("conteudo_html", "")
    if not conteudo or len(conteudo) < 50:
        skipped += 1
        continue

    # Enhance
    new_content, changes = enhance_content(conteudo, titulo)

    if not changes:
        skipped += 1
        continue

    # Update
    payload = {"conteudo_html": new_content}
    data_bytes = json.dumps(payload).encode("utf-8")
    req = Request(
        f"{API}/api/artigos/{artigo['id']}",
        data=data_bytes,
        headers={"Content-Type": "application/json"},
        method="PUT",
    )
    try:
        urlopen(req)
        changes_str = ", ".join(changes)
        print(f"  {i:>3}. OK [{changes_str}]: {slug[:55]}")
        updated += 1
    except HTTPError as e:
        body = e.read().decode()
        print(f"  {i:>3}. ERRO ({e.code}): {slug[:55]} - {body[:80]}")
        errors += 1

    if i % 20 == 0:
        time.sleep(0.5)

print(f"\n{'='*60}")
print(f"Content enhancement concluido!")
print(f"  Atualizados: {updated}")
print(f"  Sem alteracoes: {skipped}")
print(f"  Erros: {errors}")

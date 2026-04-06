import json

with open(r'c:\Users\PC\Desktop\LSF-Intelligence-AI\backups\exec_30223.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

run_data = data['data']['resultData']['runData']
node_run = run_data['Calcular Orcamento Detalhado'][0]
branch = node_run['data']['main'][0]
jdata = branch[0]['json']
orc_cats = jdata['orcamento']['categorias']

# Check ALL string values for problematic chars
problems = []
for i, cat in enumerate(orc_cats):
    for j, it in enumerate(cat.get('itens', [])):
        for field in ['desc', 'descricao_tecnica', 'fornecedor', 'codigo', 'fonte']:
            val = it.get(field)
            if val is None:
                continue
            val = str(val)
            # Check for control chars
            ctrl = [(pos, hex(ord(ch))) for pos, ch in enumerate(val) if ord(ch) < 32]
            if ctrl:
                problems.append(f'Cat{i} Item{j} {field}: CONTROL CHARS at {ctrl[:5]}')
            # Check for n8n expression breakers
            if '}}' in val:
                problems.append(f'Cat{i} Item{j} {field}: contains }}' + '}')
            if '{{' in val:
                problems.append(f'Cat{i} Item{j} {field}: contains ' + '{{')

if problems:
    print('PROBLEMS FOUND:')
    for p in problems:
        print(f'  - {p}')
else:
    print('No problematic characters in orcamento items')

# Check quantitativos
quant = jdata.get('quantitativos', {})
print()
print('Quantitativos observacoes:', quant.get('observacoes', 'N/A')[:200])

# Check for undefined/NaN values in items
print()
print('=== Checking for missing pu in HAB items ===')
for i, cat in enumerate(orc_cats):
    for j, it in enumerate(cat.get('itens', [])):
        if it.get('total') is None:
            print(f'Cat{i} Item{j}: total is None! desc={it.get("desc", "?")[:50]}')
        if it.get('pu_mat') is None and it.get('pu_mo') is None and it.get('pu') is None:
            print(f'Cat{i} Item{j}: ALL pu fields None! desc={it.get("desc", "?")[:50]}')

# Try to simulate what the expression does
print()
print('=== Simulating formatEUR calls ===')
resumo = jdata['orcamento']['resumo']
try:
    # Python equivalent of toLocaleString
    for k, v in resumo.items():
        if isinstance(v, (int, float)):
            formatted = f'{v:,.2f}'
        else:
            print(f'resumo.{k} = {v} (type: {type(v).__name__}) - NOT A NUMBER')
except Exception as e:
    print(f'Error: {e}')

print()
print('All resumo values OK')

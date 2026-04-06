import json

with open(r'c:\Users\PC\Desktop\LSF-Intelligence-AI\backups\exec_30223.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

run_data = data.get('data', {}).get('resultData', {}).get('runData', {})

# Check Calcular Orcamento output - look for special chars in desc fields
node_run = run_data['Calcular Orcamento Detalhado'][0]
branch = node_run['data']['main'][0]
jdata = branch[0]['json']
orc = jdata['orcamento']
cats = orc['categorias']

problematic = ["'", '"', '\\', '`', '{', '}']

for cat in cats:
    for it in cat.get('itens', []):
        for field_name in ['desc', 'descricao_tecnica', 'fornecedor', 'codigo', 'fonte']:
            field_val = str(it.get(field_name, '') or '')
            for c in problematic:
                if c in field_val:
                    print(f"Cat: {cat['nome'][:40]} | Field: {field_name}")
                    print(f"  Char: {repr(c)}")
                    print(f"  Value: {field_val[:200]}")
                    print()
                    break

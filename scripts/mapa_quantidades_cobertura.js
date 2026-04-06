
// ============================================================
// LSF Intelligence - MAPA DE QUANTIDADES: COBERTURA / TELHADO (COB)
// Apenas cobertura + impermeabilização (reabilitação ou nova)
// ============================================================

const PRECOS_UNITARIOS_COB = {
  // DEMOLIÇÃO (reabilitação)
  demolicao_cobertura: { preco: 18, unidade: 'm²' },
  remocao_entulho: { preco: 12, unidade: 'm²' },

  // ESTRUTURA DE COBERTURA
  estrutura_madeira: { preco: 55, unidade: 'm²' },
  estrutura_metalica: { preco: 65, unidade: 'm²' },
  estrutura_lsf: { preco: 85, unidade: 'm²' },

  // TELHA
  telha_ceramica: { preco: 35, unidade: 'm²' },
  telha_betao: { preco: 28, unidade: 'm²' },
  subtelha: { preco: 12, unidade: 'm²' },

  // PAINEL SANDWICH
  painel_sandwich_50: { preco: 45, unidade: 'm²' },
  painel_sandwich_80: { preco: 55, unidade: 'm²' },

  // IMPERMEABILIZAÇÃO
  impermeabilizacao_membrana: { preco: 40, unidade: 'm²' },
  barreira_vapor: { preco: 8, unidade: 'm²' },

  // ISOLAMENTO
  isolamento_termico: { preco: 35, unidade: 'm²' },

  // ACESSÓRIOS
  caleiras: { preco: 32, unidade: 'ml' },
  rufos: { preco: 28, unidade: 'ml' },
  tubos_queda: { preco: 25, unidade: 'ml' },
  cumeeira: { preco: 22, unidade: 'ml' },
  remates_chamine: { preco: 350, unidade: 'un' },
  claraboias: { preco: 450, unidade: 'un' },

  // ANDAIME
  andaime: { preco: 12, unidade: 'm²' },

  // DIVERSOS
  limpeza_obra: { preco: 4, unidade: 'm²' },
};

const MARGENS_COB = {
  ESTRUTURA: 0.35,
  ACABAMENTO: 0.35,
  DIVERSOS: 0.30,
};

function getMargemCategoria(categoria) {
  const catEstrutura = ['ESTRUTURA', 'DEMOLIÇÃO'];
  const catDiversos = ['DIVERSOS'];
  if (catEstrutura.includes(categoria)) return MARGENS_COB.ESTRUTURA;
  if (catDiversos.includes(categoria)) return MARGENS_COB.DIVERSOS;
  return MARGENS_COB.ACABAMENTO;
}

function calcularQuantidades(specs) {
  const {
    area_cobertura = 150,
    perimetro = 0,            // se 0, calcula automaticamente
    tipo_estrutura = 'madeira', // madeira / metalica / lsf
    tipo_revestimento = 'telha_ceramica', // telha_ceramica / telha_betao / sandwich_50 / sandwich_80
    e_reabilitacao = false,
    tem_isolamento = true,
    num_chamines = 0,
    num_claraboias = 0,
    extras = []
  } = specs;

  const perim = perimetro || Math.sqrt(area_cobertura) * 4.2;
  const comprimento_caleiras = perim * 0.5;
  const comprimento_cumeeira = Math.sqrt(area_cobertura) * 0.5;

  return {
    specs_input: specs,
    tipo_obra: 'COB',
    tipo_obra_nome: 'Cobertura / Telhado',
    calculos_base: { area_cobertura, perimetro: perim },
    quantidades: {
      // DEMOLIÇÃO (se reabilitação)
      ...(e_reabilitacao ? {
        demolicao_cobertura: { qtd: area_cobertura, unidade: 'm²', descricao: 'Demolição da cobertura existente, incluindo telha, ripado e elementos deteriorados' },
        remocao_entulho: { qtd: area_cobertura, unidade: 'm²', descricao: 'Remoção e transporte de entulho a vazadouro autorizado' },
      } : {}),

      // ESTRUTURA
      [`estrutura_${tipo_estrutura}`]: { qtd: area_cobertura, unidade: 'm²', descricao: tipo_estrutura === 'madeira'
        ? 'Estrutura de cobertura em madeira tratada (varas, ripas, contra-ripas)'
        : tipo_estrutura === 'metalica'
          ? 'Estrutura metálica de cobertura com asnas e madres'
          : 'Estrutura LSF para cobertura em perfis galvanizados' },

      // IMPERMEABILIZAÇÃO
      impermeabilizacao_membrana: { qtd: area_cobertura, unidade: 'm²', descricao: 'Membrana impermeabilizante APP/SBS com primário de aderência' },
      barreira_vapor: { qtd: area_cobertura, unidade: 'm²', descricao: 'Barreira de vapor pelo interior' },

      // ISOLAMENTO
      ...(tem_isolamento ? {
        isolamento_termico: { qtd: area_cobertura, unidade: 'm²', descricao: 'Isolamento térmico em lã de rocha 100mm' },
      } : {}),

      // REVESTIMENTO
      ...(tipo_revestimento === 'telha_ceramica' ? {
        subtelha: { qtd: area_cobertura, unidade: 'm²', descricao: 'Membrana de subtelha permeável ao vapor' },
        telha_ceramica: { qtd: area_cobertura, unidade: 'm²', descricao: 'Telha cerâmica tipo Lusa/Marselha com peças especiais' },
        cumeeira: { qtd: comprimento_cumeeira, unidade: 'ml', descricao: 'Cumeeira cerâmica ventilada' },
      } : tipo_revestimento === 'telha_betao' ? {
        subtelha: { qtd: area_cobertura, unidade: 'm²', descricao: 'Membrana de subtelha permeável ao vapor' },
        telha_betao: { qtd: area_cobertura, unidade: 'm²', descricao: 'Telha de betão com acabamento colorido' },
        cumeeira: { qtd: comprimento_cumeeira, unidade: 'ml', descricao: 'Cumeeira em betão' },
      } : tipo_revestimento === 'sandwich_80' ? {
        painel_sandwich_80: { qtd: area_cobertura, unidade: 'm²', descricao: 'Painel sandwich 80mm (aço lacado + PIR)' },
      } : {
        painel_sandwich_50: { qtd: area_cobertura, unidade: 'm²', descricao: 'Painel sandwich 50mm (aço lacado + PIR)' },
      }),

      // ACESSÓRIOS
      caleiras: { qtd: comprimento_caleiras, unidade: 'ml', descricao: 'Caleiras em alumínio/zinco' },
      rufos: { qtd: perim * 0.3, unidade: 'ml', descricao: 'Rufos em alumínio lacado' },
      tubos_queda: { qtd: Math.ceil(perim / 10) * 3, unidade: 'ml', descricao: 'Tubos de queda em PVC DN110' },

      ...(num_chamines > 0 ? {
        remates_chamine: { qtd: num_chamines, unidade: 'un', descricao: 'Remate de impermeabilização em torno de chaminé existente' },
      } : {}),
      ...(num_claraboias > 0 ? {
        claraboias: { qtd: num_claraboias, unidade: 'un', descricao: 'Clarabóia em policarbonato com abertura de ventilação' },
      } : {}),

      // ANDAIME
      andaime: { qtd: area_cobertura, unidade: 'm²', descricao: 'Montagem e desmontagem de andaime tubular' },

      // DIVERSOS
      limpeza_obra: { qtd: area_cobertura, unidade: 'm²', descricao: 'Limpeza final' },
    }
  };
}

function gerarOrcamentoDetalhado(specs) {
  const mapa = calcularQuantidades(specs);
  const linhas = [];
  let totalCustoDireto = 0;
  let totalVenda = 0;

  const tipo_estrutura = specs.tipo_estrutura || 'madeira';
  const tipo_revestimento = specs.tipo_revestimento || 'telha_ceramica';
  const e_reabilitacao = specs.e_reabilitacao || false;

  const revestimento_items = tipo_revestimento.startsWith('sandwich')
    ? [tipo_revestimento === 'sandwich_80' ? 'painel_sandwich_80' : 'painel_sandwich_50']
    : ['subtelha', tipo_revestimento, 'cumeeira'];

  const categorias = {
    ...(e_reabilitacao ? { 'DEMOLIÇÃO': ['demolicao_cobertura', 'remocao_entulho'] } : {}),
    'ESTRUTURA': [`estrutura_${tipo_estrutura}`],
    'IMPERMEABILIZAÇÃO': ['impermeabilizacao_membrana', 'barreira_vapor', 'isolamento_termico'],
    'REVESTIMENTO': revestimento_items,
    'DRENAGEM E ACESSÓRIOS': ['caleiras', 'rufos', 'tubos_queda', 'remates_chamine', 'claraboias'],
    'ANDAIME': ['andaime'],
    'DIVERSOS': ['limpeza_obra'],
  };

  for (const [categoria, items] of Object.entries(categorias)) {
    let subtotalCustoCategoria = 0;
    const linhasCategoria = [];
    const margemAplicada = getMargemCategoria(categoria);

    for (const item of items) {
      const quantidade = mapa.quantidades[item];
      if (!quantidade || quantidade.qtd === 0) continue;
      const precoUnitCusto = PRECOS_UNITARIOS_COB[item];
      if (!precoUnitCusto) continue;

      const custoTotalItem = quantidade.qtd * precoUnitCusto.preco;
      const precoVendaUnitario = precoUnitCusto.preco * (1 + margemAplicada);
      const vendaTotalItem = quantidade.qtd * precoVendaUnitario;
      subtotalCustoCategoria += custoTotalItem;

      linhasCategoria.push({
        codigo: item.toUpperCase(),
        descricao: quantidade.descricao,
        quantidade: Math.round(quantidade.qtd * 100) / 100,
        unidade: quantidade.unidade,
        preco_unitario_venda: Math.round(precoVendaUnitario * 100) / 100,
        valor_total: Math.round(vendaTotalItem * 100) / 100
      });
    }

    if (linhasCategoria.length > 0) {
      const subtotalVendaCategoria = linhasCategoria.reduce((acc, i) => acc + i.valor_total, 0);
      linhas.push({
        categoria,
        margem_aplicada: `${Math.round(margemAplicada * 100)}%`,
        itens: linhasCategoria,
        subtotal: Math.round(subtotalVendaCategoria * 100) / 100
      });
      totalCustoDireto += subtotalCustoCategoria;
      totalVenda += subtotalVendaCategoria;
    }
  }

  return {
    projeto: {
      tipo_obra: 'COB',
      tipo_obra_nome: 'Cobertura / Telhado',
      area_cobertura: specs.area_cobertura || 150,
      tipo_estrutura,
      tipo_revestimento,
      e_reabilitacao,
    },
    orcamento: linhas,
    resumo: {
      total_custo_direto: Math.round(totalCustoDireto * 100) / 100,
      total_proposta_venda: Math.round(totalVenda * 100) / 100,
      preco_m2_venda: Math.round((totalVenda / (specs.area_cobertura || 150)) * 100) / 100,
      nota: "Cobertura - Margens: Estrutura 35% | Acabamentos 35% | Diversos 30%"
    }
  };
}

module.exports = { PRECOS_UNITARIOS: PRECOS_UNITARIOS_COB, calcularQuantidades, gerarOrcamentoDetalhado };

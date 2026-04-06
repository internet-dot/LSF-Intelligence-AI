
// ============================================================
// LSF Intelligence - MAPA DE QUANTIDADES: GARAGEM (GAR)
// Estrutura mínima: fundação + paredes + cobertura + portão
// ============================================================

const PRECOS_UNITARIOS_GAR = {
  // FUNDAÇÕES
  sapata_betao: { preco: 120, unidade: 'm³' },
  laje_fundacao: { preco: 40, unidade: 'm²' },

  // ESTRUTURA
  estrutura_paredes: { preco: 70, unidade: 'm²' },
  estrutura_cobertura: { preco: 55, unidade: 'm²' },

  // COBERTURA
  painel_sandwich_50: { preco: 45, unidade: 'm²' },
  caleiras: { preco: 32, unidade: 'ml' },
  rufos: { preco: 28, unidade: 'ml' },

  // REVESTIMENTO EXTERIOR
  chapa_perfilada_parede: { preco: 38, unidade: 'm²' },
  reboco_exterior: { preco: 22, unidade: 'm²' },

  // PORTÃO
  portao_seccional: { preco: 2200, unidade: 'un' },
  portao_basculante: { preco: 1800, unidade: 'un' },
  porta_pedestres: { preco: 450, unidade: 'un' },

  // PISO
  laje_betao: { preco: 40, unidade: 'm²' },

  // ELÉTRICA MÍNIMA
  iluminacao_basica: { preco: 15, unidade: 'm²' },
  tomadas_basicas: { preco: 80, unidade: 'un' },
  quadro_eletrico: { preco: 450, unidade: 'un' },

  // DIVERSOS
  limpeza_obra: { preco: 3, unidade: 'm²' },
};

const MARGENS_GAR = {
  ESTRUTURA: 0.35,
  ACABAMENTO: 0.30,
  DIVERSOS: 0.25,
};

function getMargemCategoria(categoria) {
  const catEstrutura = ['ESTRUTURA', 'FUNDAÇÕES', 'COBERTURA'];
  if (catEstrutura.includes(categoria)) return MARGENS_GAR.ESTRUTURA;
  return MARGENS_GAR.ACABAMENTO;
}

function calcularQuantidades(specs) {
  const {
    area_bruta = 30,
    pe_direito = 3.0,
    formato = 'rectangular',
    tipo_portao = 'seccional',
    num_portoes = 1,
    tem_porta_pedestres = false,
    revestimento_ext = 'chapa', // chapa / reboco
    extras = []
  } = specs;

  const perimetro = Math.sqrt(area_bruta) * 4.2;
  const area_paredes_ext = perimetro * pe_direito;
  const area_cobertura = area_bruta * 1.05;

  return {
    specs_input: specs,
    tipo_obra: 'GAR',
    tipo_obra_nome: 'Garagem',
    calculos_base: { perimetro, area_paredes_ext, area_cobertura },
    quantidades: {
      // FUNDAÇÕES
      sapata_betao: { qtd: perimetro * 0.4 * 0.4, unidade: 'm³', descricao: 'Sapatas em betão armado C25/30 para fundação de garagem' },
      laje_fundacao: { qtd: area_bruta, unidade: 'm²', descricao: 'Laje de pavimento em betão armado com acabamento afagado para garagem' },

      // ESTRUTURA
      estrutura_paredes: { qtd: area_paredes_ext, unidade: 'm²', descricao: 'Estrutura em perfis de aço galvanizado ou alvenaria para paredes de garagem' },
      estrutura_cobertura: { qtd: area_cobertura, unidade: 'm²', descricao: 'Estrutura de cobertura em perfis metálicos com madres' },

      // COBERTURA
      painel_sandwich_50: { qtd: area_cobertura, unidade: 'm²', descricao: 'Painel sandwich 50mm para cobertura' },
      caleiras: { qtd: perimetro * 0.4, unidade: 'ml', descricao: 'Caleiras em alumínio/zinco' },
      rufos: { qtd: perimetro * 0.3, unidade: 'ml', descricao: 'Rufos em alumínio' },

      // REVESTIMENTO EXTERIOR
      [`${revestimento_ext === 'reboco' ? 'reboco_exterior' : 'chapa_perfilada_parede'}`]: { qtd: area_paredes_ext, unidade: 'm²', descricao: revestimento_ext === 'reboco' ? 'Reboco exterior armado com rede e acabamento areado' : 'Chapa perfilada galvanizada lacada para paredes' },

      // PORTÃO
      [`portao_${tipo_portao}`]: { qtd: num_portoes, unidade: 'un', descricao: `Portão de garagem ${tipo_portao} motorizado com comando remoto` },
      ...(tem_porta_pedestres ? {
        porta_pedestres: { qtd: 1, unidade: 'un', descricao: 'Porta metálica pedestre com fechadura' },
      } : {}),

      // ELÉTRICA MÍNIMA
      iluminacao_basica: { qtd: area_bruta, unidade: 'm²', descricao: 'Iluminação básica LED com interruptor e sensor de presença' },
      tomadas_basicas: { qtd: Math.max(2, Math.ceil(area_bruta / 15)), unidade: 'un', descricao: 'Tomadas monofásicas 16A IP44 estanques' },
      quadro_eletrico: { qtd: 1, unidade: 'un', descricao: 'Quadro eléctrico monofásico com protecções' },

      // DIVERSOS
      limpeza_obra: { qtd: area_bruta, unidade: 'm²', descricao: 'Limpeza final de obra' },
    }
  };
}

function gerarOrcamentoDetalhado(specs) {
  const mapa = calcularQuantidades(specs);
  const linhas = [];
  let totalCustoDireto = 0;
  let totalVenda = 0;

  const tipo_portao = specs.tipo_portao || 'seccional';
  const revestimento_ext = specs.revestimento_ext || 'chapa';
  const rev_key = revestimento_ext === 'reboco' ? 'reboco_exterior' : 'chapa_perfilada_parede';

  const categorias = {
    'FUNDAÇÕES': ['sapata_betao', 'laje_fundacao'],
    'ESTRUTURA': ['estrutura_paredes', 'estrutura_cobertura'],
    'COBERTURA': ['painel_sandwich_50', 'caleiras', 'rufos'],
    'REVESTIMENTO EXTERIOR': [rev_key],
    'PORTÃO': [`portao_${tipo_portao}`, 'porta_pedestres'],
    'INSTALAÇÃO ELÉTRICA': ['iluminacao_basica', 'tomadas_basicas', 'quadro_eletrico'],
    'DIVERSOS': ['limpeza_obra'],
  };

  for (const [categoria, items] of Object.entries(categorias)) {
    let subtotalCustoCategoria = 0;
    const linhasCategoria = [];
    const margemAplicada = getMargemCategoria(categoria);

    for (const item of items) {
      const quantidade = mapa.quantidades[item];
      if (!quantidade || quantidade.qtd === 0) continue;
      const precoUnitCusto = PRECOS_UNITARIOS_GAR[item];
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
      tipo_obra: 'GAR',
      tipo_obra_nome: 'Garagem',
      area_bruta: specs.area_bruta || 30,
      pe_direito: specs.pe_direito || 3.0,
      tipo_portao: tipo_portao,
    },
    orcamento: linhas,
    resumo: {
      total_custo_direto: Math.round(totalCustoDireto * 100) / 100,
      total_proposta_venda: Math.round(totalVenda * 100) / 100,
      preco_m2_venda: Math.round((totalVenda / (specs.area_bruta || 30)) * 100) / 100,
      nota: "Garagem - Margens: Estrutura 35% | Acabamentos 30% | Diversos 25%"
    }
  };
}

module.exports = { PRECOS_UNITARIOS: PRECOS_UNITARIOS_GAR, calcularQuantidades, gerarOrcamentoDetalhado };


// ============================================================
// LSF Intelligence - MAPA DE QUANTIDADES: MURO / VEDAÇÃO (MUR)
// Sapata corrida + estrutura muro + reboco + pintura
// Opcional: portão de entrada
// ============================================================

const PRECOS_UNITARIOS_MUR = {
  // FUNDAÇÕES
  sapata_corrida: { preco: 85, unidade: 'ml' },

  // ESTRUTURA MURO
  alvenaria_bloco: { preco: 42, unidade: 'm²' },
  pilares_betao: { preco: 95, unidade: 'ml' },
  cinta_coroamento: { preco: 35, unidade: 'ml' },

  // REVESTIMENTO
  reboco_ambas_faces: { preco: 28, unidade: 'm²' },
  pintura_ambas_faces: { preco: 12, unidade: 'm²' },
  capeamento_topo: { preco: 18, unidade: 'ml' },

  // PORTÃO (opcional)
  portao_entrada_correr: { preco: 3500, unidade: 'un' },
  portao_entrada_abrir: { preco: 2800, unidade: 'un' },
  porta_pedestres: { preco: 650, unidade: 'un' },
  automatismo_portao: { preco: 800, unidade: 'un' },

  // VEDAÇÃO EM REDE (alternativa a muro)
  vedacao_rede_metalica: { preco: 45, unidade: 'ml' },
  postes_metalicos: { preco: 35, unidade: 'un' },

  // MURETE + REDE (combinação)
  murete_base: { preco: 55, unidade: 'ml' },

  // DIVERSOS
  escavacao: { preco: 25, unidade: 'ml' },
};

const MARGENS_MUR = {
  ESTRUTURA: 0.35,
  ACABAMENTO: 0.35,
  DIVERSOS: 0.30,
};

function getMargemCategoria(categoria) {
  const catEstrutura = ['FUNDAÇÕES', 'ESTRUTURA MURO'];
  if (catEstrutura.includes(categoria)) return MARGENS_MUR.ESTRUTURA;
  return MARGENS_MUR.ACABAMENTO;
}

function calcularQuantidades(specs) {
  const {
    comprimento = 30,
    altura = 1.8,
    tipo_muro = 'alvenaria',  // alvenaria / murete_rede / rede
    tem_portao = true,
    tipo_portao = 'correr',    // correr / abrir
    tem_porta_pedestres = true,
    tem_automatismo = true,
    duas_faces_reboco = true,
    extras = []
  } = specs;

  const area_muro = comprimento * altura;
  const num_pilares = Math.ceil(comprimento / 3); // pilar a cada 3m

  return {
    specs_input: specs,
    tipo_obra: 'MUR',
    tipo_obra_nome: 'Muro / Vedação',
    calculos_base: { comprimento, altura, area_muro, num_pilares },
    quantidades: {
      // FUNDAÇÕES
      escavacao: { qtd: comprimento, unidade: 'ml', descricao: 'Escavação para sapata corrida do muro' },
      sapata_corrida: { qtd: comprimento, unidade: 'ml', descricao: 'Sapata corrida em betão armado C25/30 (40x40cm) com armadura A500NR' },

      // ESTRUTURA
      ...(tipo_muro === 'alvenaria' ? {
        alvenaria_bloco: { qtd: area_muro, unidade: 'm²', descricao: 'Alvenaria de blocos de betão 20x20x40cm com argamassa de assentamento' },
        pilares_betao: { qtd: num_pilares * altura, unidade: 'ml', descricao: 'Pilares em betão armado 20x20cm a cada 3m, incluindo cofragem e armadura' },
        cinta_coroamento: { qtd: comprimento, unidade: 'ml', descricao: 'Cinta de coroamento em betão armado no topo do muro' },
      } : tipo_muro === 'murete_rede' ? {
        murete_base: { qtd: comprimento, unidade: 'ml', descricao: 'Murete de base em alvenaria (60cm de altura) com sapata' },
        vedacao_rede_metalica: { qtd: comprimento, unidade: 'ml', descricao: 'Vedação em rede metálica plastificada sobre murete' },
        postes_metalicos: { qtd: Math.ceil(comprimento / 2.5), unidade: 'un', descricao: 'Postes metálicos galvanizados a cada 2.5m' },
      } : {
        vedacao_rede_metalica: { qtd: comprimento, unidade: 'ml', descricao: 'Vedação em rede metálica plastificada (1.8m altura)' },
        postes_metalicos: { qtd: Math.ceil(comprimento / 2.5), unidade: 'un', descricao: 'Postes metálicos galvanizados a cada 2.5m' },
      }),

      // REVESTIMENTO (só para alvenaria e murete)
      ...(tipo_muro === 'alvenaria' ? {
        reboco_ambas_faces: { qtd: area_muro * (duas_faces_reboco ? 2 : 1), unidade: 'm²', descricao: `Reboco armado com rede de fibra de vidro (${duas_faces_reboco ? 'ambas as faces' : 'face exterior'})` },
        pintura_ambas_faces: { qtd: area_muro * (duas_faces_reboco ? 2 : 1), unidade: 'm²', descricao: `Pintura acrílica exterior (${duas_faces_reboco ? 'ambas as faces' : 'face exterior'})` },
        capeamento_topo: { qtd: comprimento, unidade: 'ml', descricao: 'Capeamento do topo do muro em betão ou pedra com pingadeira' },
      } : tipo_muro === 'murete_rede' ? {
        reboco_ambas_faces: { qtd: comprimento * 0.6 * 2, unidade: 'm²', descricao: 'Reboco do murete de base (ambas as faces)' },
        pintura_ambas_faces: { qtd: comprimento * 0.6 * 2, unidade: 'm²', descricao: 'Pintura do murete de base' },
      } : {}),

      // PORTÃO
      ...(tem_portao ? {
        [`portao_entrada_${tipo_portao}`]: { qtd: 1, unidade: 'un', descricao: `Portão de entrada ${tipo_portao === 'correr' ? 'de correr' : 'de abrir'} em chapa metálica lacada` },
        ...(tem_automatismo ? {
          automatismo_portao: { qtd: 1, unidade: 'un', descricao: 'Automatismo para portão com comando remoto e célula fotoeléctrica' },
        } : {}),
      } : {}),

      ...(tem_porta_pedestres ? {
        porta_pedestres: { qtd: 1, unidade: 'un', descricao: 'Porta pedestre metálica lacada com fechadura' },
      } : {}),
    }
  };
}

function gerarOrcamentoDetalhado(specs) {
  const mapa = calcularQuantidades(specs);
  const linhas = [];
  let totalCustoDireto = 0;
  let totalVenda = 0;

  const tipo_muro = specs.tipo_muro || 'alvenaria';
  const tipo_portao = specs.tipo_portao || 'correr';
  const tem_portao = specs.tem_portao !== false;

  const categorias = {
    'FUNDAÇÕES': ['escavacao', 'sapata_corrida'],
    'ESTRUTURA MURO': tipo_muro === 'alvenaria'
      ? ['alvenaria_bloco', 'pilares_betao', 'cinta_coroamento']
      : tipo_muro === 'murete_rede'
        ? ['murete_base', 'vedacao_rede_metalica', 'postes_metalicos']
        : ['vedacao_rede_metalica', 'postes_metalicos'],
    'REVESTIMENTO': ['reboco_ambas_faces', 'pintura_ambas_faces', 'capeamento_topo'],
    ...(tem_portao ? { 'PORTÃO E ACESSOS': [`portao_entrada_${tipo_portao}`, 'automatismo_portao', 'porta_pedestres'] } : {}),
  };

  for (const [categoria, items] of Object.entries(categorias)) {
    let subtotalCustoCategoria = 0;
    const linhasCategoria = [];
    const margemAplicada = getMargemCategoria(categoria);

    for (const item of items) {
      const quantidade = mapa.quantidades[item];
      if (!quantidade || quantidade.qtd === 0) continue;
      const precoUnitCusto = PRECOS_UNITARIOS_MUR[item];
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
      tipo_obra: 'MUR',
      tipo_obra_nome: 'Muro / Vedação',
      comprimento: specs.comprimento || 30,
      altura: specs.altura || 1.8,
      tipo_muro: tipo_muro,
      tem_portao: tem_portao,
    },
    orcamento: linhas,
    resumo: {
      total_custo_direto: Math.round(totalCustoDireto * 100) / 100,
      total_proposta_venda: Math.round(totalVenda * 100) / 100,
      preco_ml_venda: Math.round((totalVenda / (specs.comprimento || 30)) * 100) / 100,
      nota: "Muro/Vedação - Margens: Estrutura 35% | Acabamentos 35% | Diversos 30%"
    }
  };
}

module.exports = { PRECOS_UNITARIOS: PRECOS_UNITARIOS_MUR, calcularQuantidades, gerarOrcamentoDetalhado };

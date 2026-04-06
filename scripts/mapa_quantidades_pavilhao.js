
// ============================================================
// LSF Intelligence - MAPA DE QUANTIDADES: PAVILHÃO INDUSTRIAL (PAV)
// Similar a armazém mas com zona social (WCs, escritório)
// ============================================================

const PRECOS_UNITARIOS_PAV = {
  // MOVIMENTO DE TERRAS
  escavacao: { preco: 12, unidade: 'm³' },
  aterro: { preco: 22, unidade: 'm³' },

  // FUNDAÇÕES
  sapata_betao: { preco: 130, unidade: 'm³' },
  laje_fundacao_industrial: { preco: 45, unidade: 'm²' },
  impermeabilizacao_fundacao: { preco: 18, unidade: 'm²' },

  // ESTRUTURA METÁLICA
  estrutura_paredes_ext: { preco: 75, unidade: 'm²' },
  estrutura_cobertura_nave: { preco: 65, unidade: 'm²' },
  pilares_metalicos: { preco: 180, unidade: 'ml' },

  // COBERTURA
  painel_sandwich_50: { preco: 45, unidade: 'm²' },
  painel_sandwich_80: { preco: 55, unidade: 'm²' },
  caleiras_industriais: { preco: 45, unidade: 'ml' },
  rufos: { preco: 28, unidade: 'ml' },

  // REVESTIMENTO EXTERIOR
  chapa_perfilada_parede: { preco: 38, unidade: 'm²' },

  // PORTÕES
  portao_industrial_seccional: { preco: 4500, unidade: 'un' },
  portao_industrial_enrolar: { preco: 5500, unidade: 'un' },
  porta_pedestres: { preco: 650, unidade: 'un' },

  // PISO INDUSTRIAL
  laje_betao_industrial: { preco: 55, unidade: 'm²' },
  acabamento_betao_polido: { preco: 25, unidade: 'm²' },
  acabamento_epoxi: { preco: 35, unidade: 'm²' },
  juntas_dilatacao: { preco: 15, unidade: 'ml' },

  // ZONA SOCIAL - ESCRITÓRIO
  divisoria_gesso_cartonado: { preco: 42, unidade: 'm²' },
  pavimento_escritorio: { preco: 35, unidade: 'm²' },
  tecto_falso: { preco: 28, unidade: 'm²' },
  pintura_interior: { preco: 10, unidade: 'm²' },
  porta_interior: { preco: 280, unidade: 'un' },
  janela_aluminio: { preco: 320, unidade: 'm²' },

  // WC SOCIAL
  wc_social_completo: { preco: 2800, unidade: 'un' },
  wc_deficientes: { preco: 3500, unidade: 'un' },

  // ELÉTRICA
  iluminacao_industrial_led: { preco: 35, unidade: 'm²' },
  iluminacao_escritorio: { preco: 55, unidade: 'm²' },
  quadro_eletrico_trifasico: { preco: 2500, unidade: 'un' },
  tomadas_industriais: { preco: 180, unidade: 'un' },
  instalacao_eletrica_escritorio: { preco: 85, unidade: 'm²' },
  certificacao_eletrica: { preco: 500, unidade: 'un' },

  // AVAC (escritório)
  ar_condicionado_escritorio: { preco: 1100, unidade: 'un' },

  // PINTURA EXTERIOR
  pintura_exterior: { preco: 12, unidade: 'm²' },

  // LIGAÇÕES
  ramal_agua: { preco: 900, unidade: 'vg' },
  ligacao_eletrica_trifasica: { preco: 2500, unidade: 'vg' },
  ligacao_esgotos: { preco: 1200, unidade: 'vg' },

  // DIVERSOS
  limpeza_obra: { preco: 4, unidade: 'm²' },
  estaleiro: { preco: 5500, unidade: 'vg' },
};

const MARGENS_PAV = {
  ESTRUTURA: 0.35,
  ACABAMENTO: 0.30,
  DIVERSOS: 0.25,
};

function getMargemCategoria(categoria) {
  const catEstrutura = ['ESTRUTURA METÁLICA', 'FUNDAÇÕES', 'MOVIMENTO DE TERRAS', 'COBERTURA'];
  const catDiversos = ['DIVERSOS'];
  if (catEstrutura.includes(categoria)) return MARGENS_PAV.ESTRUTURA;
  if (catDiversos.includes(categoria)) return MARGENS_PAV.DIVERSOS;
  return MARGENS_PAV.ACABAMENTO;
}

function calcularQuantidades(specs) {
  const {
    area_bruta = 800,
    pisos = 1,
    pe_direito = 7.0,
    formato = 'rectangular',
    acabamento_piso = 'polido',
    num_portoes = 2,
    tipo_portao = 'seccional',
    num_wcs = 2,
    tem_wc_deficientes = true,
    area_escritorio = 40,
    cobertura_mm = 50,
    extras = []
  } = specs;

  const perimetro = calcularPerimetro(area_bruta, formato);
  const area_nave = area_bruta - area_escritorio;
  const area_paredes_ext = perimetro * pe_direito;
  const area_cobertura = area_bruta * 1.05;
  const comprimento_caleiras = perimetro * 0.5;
  const juntas_ml = Math.sqrt(area_nave) * 4;
  const perimetro_escritorio = Math.sqrt(area_escritorio) * 4;
  const area_paredes_escritorio = perimetro_escritorio * 3.0; // pé-direito reduzido no escritório

  return {
    specs_input: specs,
    tipo_obra: 'PAV',
    tipo_obra_nome: 'Pavilhão Industrial',
    calculos_base: { perimetro, area_paredes_ext, area_cobertura, pe_direito, area_nave, area_escritorio },
    quantidades: {
      // TERRAS
      escavacao: { qtd: area_bruta * 0.5, unidade: 'm³', descricao: 'Escavação mecânica para fundações e regularização do terreno' },
      aterro: { qtd: area_bruta * 0.2, unidade: 'm³', descricao: 'Aterro com materiais seleccionados e compactação' },

      // FUNDAÇÕES
      sapata_betao: { qtd: perimetro * 0.6 * 0.6, unidade: 'm³', descricao: 'Sapatas em betão armado C25/30 para pilares e paredes' },
      laje_fundacao_industrial: { qtd: area_bruta, unidade: 'm²', descricao: 'Laje de pavimento industrial em betão armado C30/37, 20cm, malha dupla e fibras metálicas' },
      impermeabilizacao_fundacao: { qtd: area_bruta, unidade: 'm²', descricao: 'Impermeabilização com membrana de polietileno 200μm' },

      // ESTRUTURA
      estrutura_paredes_ext: { qtd: area_paredes_ext, unidade: 'm²', descricao: 'Estrutura metálica para paredes exteriores' },
      pilares_metalicos: { qtd: pe_direito * Math.ceil(perimetro / 6), unidade: 'ml', descricao: 'Pilares metálicos HEB/IPE com chapas de base e chumbadouros' },
      estrutura_cobertura_nave: { qtd: area_cobertura, unidade: 'm²', descricao: 'Estrutura metálica de cobertura com asnas treliçadas e madres' },

      // COBERTURA
      [`painel_sandwich_${cobertura_mm}`]: { qtd: area_cobertura, unidade: 'm²', descricao: `Painel sandwich ${cobertura_mm}mm com face lacada e núcleo PIR` },
      caleiras_industriais: { qtd: comprimento_caleiras, unidade: 'ml', descricao: 'Caleiras industriais em zinco/alumínio' },
      rufos: { qtd: perimetro * 0.4, unidade: 'ml', descricao: 'Rufos em alumínio lacado' },

      // REVESTIMENTO EXTERIOR
      chapa_perfilada_parede: { qtd: area_paredes_ext, unidade: 'm²', descricao: 'Chapa perfilada galvanizada lacada para paredes exteriores' },

      // PORTÕES
      [`portao_industrial_${tipo_portao}`]: { qtd: num_portoes, unidade: 'un', descricao: `Portão industrial ${tipo_portao} motorizado (mín. 4.0x4.5m) com comando remoto` },
      porta_pedestres: { qtd: Math.max(2, Math.ceil(area_bruta / 400)), unidade: 'un', descricao: 'Porta metálica pedestre com barra antipânico' },

      // PISO
      [`acabamento_${acabamento_piso === 'epoxi' ? 'epoxi' : 'betao_polido'}`]: { qtd: area_nave, unidade: 'm²', descricao: acabamento_piso === 'epoxi' ? 'Acabamento epóxi bicomponente antiderrapante' : 'Betão polido com endurecedor de superfície' },
      juntas_dilatacao: { qtd: juntas_ml, unidade: 'ml', descricao: 'Juntas de dilatação com selante poliuretano' },

      // ZONA ESCRITÓRIO
      divisoria_gesso_cartonado: { qtd: area_paredes_escritorio, unidade: 'm²', descricao: 'Divisórias em gesso cartonado duplo com isolamento acústico para zona de escritório' },
      pavimento_escritorio: { qtd: area_escritorio, unidade: 'm²', descricao: 'Pavimento flutuante/vinílico para zona de escritório' },
      tecto_falso: { qtd: area_escritorio, unidade: 'm²', descricao: 'Tecto falso em gesso cartonado com isolamento e iluminação embutida' },
      pintura_interior: { qtd: area_paredes_escritorio + area_escritorio, unidade: 'm²', descricao: 'Pintura interior de escritório (paredes e tecto)' },
      porta_interior: { qtd: Math.max(2, Math.ceil(area_escritorio / 15)), unidade: 'un', descricao: 'Portas interiores do escritório' },
      janela_aluminio: { qtd: Math.max(2, Math.ceil(area_escritorio / 10)) * 1.5, unidade: 'm²', descricao: 'Janelas em alumínio com vidro duplo para escritório' },

      // WCs
      wc_social_completo: { qtd: num_wcs, unidade: 'un', descricao: 'WC social completo com sanita, lavatório, revestimento cerâmico e ventilação' },
      ...(tem_wc_deficientes ? {
        wc_deficientes: { qtd: 1, unidade: 'un', descricao: 'WC adaptado para mobilidade reduzida conforme regulamento' },
      } : {}),

      // ELÉTRICA
      iluminacao_industrial_led: { qtd: area_nave, unidade: 'm²', descricao: 'Iluminação industrial LED da nave' },
      iluminacao_escritorio: { qtd: area_escritorio, unidade: 'm²', descricao: 'Iluminação de escritório com painéis LED embutidos' },
      quadro_eletrico_trifasico: { qtd: 1, unidade: 'un', descricao: 'Quadro eléctrico trifásico principal' },
      tomadas_industriais: { qtd: Math.max(4, Math.ceil(area_nave / 80)), unidade: 'un', descricao: 'Tomadas industriais trifásicas IP44' },
      instalacao_eletrica_escritorio: { qtd: area_escritorio, unidade: 'm²', descricao: 'Instalação eléctrica completa do escritório (tomadas, dados, iluminação)' },
      certificacao_eletrica: { qtd: 1, unidade: 'un', descricao: 'Certificação eléctrica DGEG' },

      // AVAC ESCRITÓRIO
      ar_condicionado_escritorio: { qtd: Math.ceil(area_escritorio / 25), unidade: 'un', descricao: 'Ar condicionado split para escritório' },

      // PINTURA EXTERIOR
      pintura_exterior: { qtd: area_paredes_ext * 0.3, unidade: 'm²', descricao: 'Pintura exterior de remates e elementos metálicos' },

      // LIGAÇÕES
      ramal_agua: { qtd: 1, unidade: 'vg', descricao: 'Ramal de ligação à rede pública de água' },
      ligacao_eletrica_trifasica: { qtd: 1, unidade: 'vg', descricao: 'Ramal eléctrico trifásico' },
      ligacao_esgotos: { qtd: 1, unidade: 'vg', descricao: 'Ramal de ligação à rede de esgotos' },

      // DIVERSOS
      limpeza_obra: { qtd: area_bruta, unidade: 'm²', descricao: 'Limpeza final de obra' },
      estaleiro: { qtd: 1, unidade: 'vg', descricao: 'Estaleiro de obra' },
    }
  };
}

function calcularPerimetro(area, formato) {
  switch (formato) {
    case 'L-shaped': return Math.sqrt(area) * 5.2;
    case 'irregular': return Math.sqrt(area) * 4.8;
    default: return Math.sqrt(area) * 4.2;
  }
}

function gerarOrcamentoDetalhado(specs) {
  const mapa = calcularQuantidades(specs);
  const linhas = [];
  let totalCustoDireto = 0;
  let totalVenda = 0;

  const acabamento_piso = specs.acabamento_piso || 'polido';
  const tipo_portao = specs.tipo_portao || 'seccional';
  const cobertura_mm = specs.cobertura_mm || 50;

  const categorias = {
    'MOVIMENTO DE TERRAS': ['escavacao', 'aterro'],
    'FUNDAÇÕES': ['sapata_betao', 'laje_fundacao_industrial', 'impermeabilizacao_fundacao'],
    'ESTRUTURA METÁLICA': ['estrutura_paredes_ext', 'pilares_metalicos', 'estrutura_cobertura_nave'],
    'COBERTURA': [`painel_sandwich_${cobertura_mm}`, 'caleiras_industriais', 'rufos'],
    'REVESTIMENTO EXTERIOR': ['chapa_perfilada_parede', 'pintura_exterior'],
    'PORTÕES E ACESSOS': [`portao_industrial_${tipo_portao}`, 'porta_pedestres'],
    'PISO INDUSTRIAL': [`acabamento_${acabamento_piso === 'epoxi' ? 'epoxi' : 'betao_polido'}`, 'juntas_dilatacao'],
    'ZONA ESCRITÓRIO': ['divisoria_gesso_cartonado', 'pavimento_escritorio', 'tecto_falso', 'pintura_interior', 'porta_interior', 'janela_aluminio'],
    'INSTALAÇÕES SANITÁRIAS': ['wc_social_completo', 'wc_deficientes'],
    'INSTALAÇÃO ELÉTRICA': ['iluminacao_industrial_led', 'iluminacao_escritorio', 'quadro_eletrico_trifasico', 'tomadas_industriais', 'instalacao_eletrica_escritorio', 'certificacao_eletrica'],
    'AVAC': ['ar_condicionado_escritorio'],
    'LIGAÇÕES EXTERNAS': ['ramal_agua', 'ligacao_eletrica_trifasica', 'ligacao_esgotos'],
    'DIVERSOS': ['limpeza_obra', 'estaleiro'],
  };

  for (const [categoria, items] of Object.entries(categorias)) {
    let subtotalCustoCategoria = 0;
    const linhasCategoria = [];
    const margemAplicada = getMargemCategoria(categoria);

    for (const item of items) {
      const quantidade = mapa.quantidades[item];
      if (!quantidade || quantidade.qtd === 0) continue;
      const precoUnitCusto = PRECOS_UNITARIOS_PAV[item];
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
      tipo_obra: 'PAV',
      tipo_obra_nome: 'Pavilhão Industrial',
      area_bruta: specs.area_bruta || 800,
      pisos: specs.pisos || 1,
      pe_direito: specs.pe_direito || 7.0,
      num_portoes: specs.num_portoes || 2,
      area_escritorio: specs.area_escritorio || 40,
      num_wcs: specs.num_wcs || 2,
    },
    orcamento: linhas,
    resumo: {
      total_custo_direto: Math.round(totalCustoDireto * 100) / 100,
      total_proposta_venda: Math.round(totalVenda * 100) / 100,
      preco_m2_venda: Math.round((totalVenda / (specs.area_bruta || 800)) * 100) / 100,
      nota: "Pavilhão Industrial - Margens: Estrutura 35% | Acabamentos 30% | Diversos 25%"
    }
  };
}

module.exports = { PRECOS_UNITARIOS: PRECOS_UNITARIOS_PAV, calcularQuantidades, gerarOrcamentoDetalhado };

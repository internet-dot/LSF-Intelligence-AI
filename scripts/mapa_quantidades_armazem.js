
// ============================================================
// LSF Intelligence - MAPA DE QUANTIDADES: ARMAZÉM (ARM)
// Cálculo de orçamento para armazéns e naves industriais
// ============================================================

/**
 * Armazém: espaço aberto, sem divisórias interiores, pé-direito alto (6-8m),
 * cobertura em painel sandwich, portão industrial, elétrica básica.
 * Sem: WCs de habitação, cozinha, quartos, roupeiros, ETICS, pav. flutuante.
 * Opcional: 1 WC social, zona de escritório pequena.
 */

// ============================================================
// PREÇOS UNITÁRIOS - ARMAZÉM (€)
// ============================================================

const PRECOS_UNITARIOS_ARM = {
  // MOVIMENTO DE TERRAS
  escavacao: { preco: 12, unidade: 'm³' },
  aterro: { preco: 22, unidade: 'm³' },
  transporte_vazadouro: { preco: 16, unidade: 'm³' },

  // FUNDAÇÕES (mais robustas para vãos grandes)
  sapata_betao: { preco: 130, unidade: 'm³' },
  laje_fundacao_industrial: { preco: 45, unidade: 'm²' },
  impermeabilizacao_fundacao: { preco: 18, unidade: 'm²' },

  // ESTRUTURA LSF / METÁLICA
  estrutura_paredes_ext: { preco: 75, unidade: 'm²' },
  estrutura_cobertura_nave: { preco: 65, unidade: 'm²' },
  pilares_metalicos: { preco: 180, unidade: 'ml' },

  // COBERTURA (painel sandwich - sem telha cerâmica)
  painel_sandwich_50: { preco: 45, unidade: 'm²' },
  painel_sandwich_80: { preco: 55, unidade: 'm²' },
  caleiras_industriais: { preco: 45, unidade: 'ml' },
  rufos: { preco: 28, unidade: 'ml' },

  // REVESTIMENTO EXTERIOR (chapa perfilada ou sandwich)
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

  // ELÉTRICA BÁSICA (iluminação + quadro)
  iluminacao_industrial_led: { preco: 35, unidade: 'm²' },
  quadro_eletrico_trifasico: { preco: 2500, unidade: 'un' },
  tomadas_industriais: { preco: 180, unidade: 'un' },
  certificacao_eletrica: { preco: 500, unidade: 'un' },

  // PINTURA EXTERIOR
  pintura_exterior: { preco: 12, unidade: 'm²' },

  // LIGAÇÕES EXTERNAS
  ramal_agua: { preco: 900, unidade: 'vg' },
  ligacao_eletrica_trifasica: { preco: 2500, unidade: 'vg' },

  // WC SOCIAL (opcional - 1 apenas)
  wc_social_completo: { preco: 2800, unidade: 'un' },

  // DIVERSOS
  limpeza_obra: { preco: 4, unidade: 'm²' },
  estaleiro: { preco: 5000, unidade: 'vg' },
};

// ============================================================
// MARGENS
// ============================================================
const MARGENS_ARM = {
  ESTRUTURA: 0.35,
  ACABAMENTO: 0.30,
  DIVERSOS: 0.25,
};

function getMargemCategoria(categoria) {
  const catEstrutura = ['ESTRUTURA METÁLICA', 'FUNDAÇÕES', 'MOVIMENTO DE TERRAS', 'COBERTURA'];
  const catDiversos = ['DIVERSOS'];
  if (catEstrutura.includes(categoria)) return MARGENS_ARM.ESTRUTURA;
  if (catDiversos.includes(categoria)) return MARGENS_ARM.DIVERSOS;
  return MARGENS_ARM.ACABAMENTO;
}

// ============================================================
// CÁLCULO DE QUANTIDADES - ARMAZÉM
// ============================================================

function calcularQuantidades(specs) {
  const {
    area_bruta = 500,
    pisos = 1,
    pe_direito = 6.0,         // armazéns: 6-8m típico
    formato = 'rectangular',
    acabamento_piso = 'polido', // polido / epoxi
    num_portoes = 1,
    tipo_portao = 'seccional', // seccional / enrolar
    tem_wc_social = true,
    tem_escritorio = false,
    area_escritorio = 0,
    cobertura_mm = 50,         // 50mm ou 80mm sandwich
    extras = []
  } = specs;

  const perimetro = calcularPerimetro(area_bruta, formato);
  const area_paredes_ext = perimetro * pe_direito;
  const area_cobertura = area_bruta * 1.05; // inclinação mínima
  const comprimento_caleiras = perimetro * 0.5;
  const juntas_ml = Math.sqrt(area_bruta) * 4; // juntas de dilatação

  return {
    specs_input: specs,
    tipo_obra: 'ARM',
    tipo_obra_nome: 'Armazém',
    calculos_base: {
      perimetro,
      area_paredes_ext,
      area_cobertura,
      pe_direito,
    },
    quantidades: {
      // MOVIMENTO DE TERRAS
      escavacao: { qtd: area_bruta * 0.5, unidade: 'm³', descricao: 'Escavação mecânica para abertura de caboucos de fundação e regularização do terreno para implantação do armazém, incluindo remoção e transporte a vazadouro' },
      aterro: { qtd: area_bruta * 0.2, unidade: 'm³', descricao: 'Aterro com materiais seleccionados para regularização, incluindo compactação mecânica a 95% Proctor' },

      // FUNDAÇÕES
      sapata_betao: { qtd: perimetro * 0.6 * 0.6, unidade: 'm³', descricao: 'Sapatas em betão armado C25/30 para pilares e paredes, incluindo cofragem, armadura A500NR e vibração' },
      laje_fundacao_industrial: { qtd: area_bruta, unidade: 'm²', descricao: 'Laje de pavimento industrial em betão armado C30/37 com espessura de 20cm, malha electrossoldada dupla, fibras metálicas (20kg/m³), juntas de retracção e acabamento mecânico' },
      impermeabilizacao_fundacao: { qtd: area_bruta, unidade: 'm²', descricao: 'Impermeabilização de fundação com membrana de polietileno 200μm, incluindo sobreposições e protecção' },

      // ESTRUTURA
      estrutura_paredes_ext: { qtd: area_paredes_ext, unidade: 'm²', descricao: 'Estrutura metálica para paredes exteriores em perfis de aço galvanizado, incluindo montantes, travessas e contraventamento' },
      pilares_metalicos: { qtd: pe_direito * Math.ceil(perimetro / 6), unidade: 'ml', descricao: 'Pilares metálicos em perfil HEB/IPE para suporte da cobertura, incluindo chapas de base, chumbadouros e ligações aparafusadas' },
      estrutura_cobertura_nave: { qtd: area_cobertura, unidade: 'm²', descricao: 'Estrutura metálica de cobertura tipo nave com asnas treliçadas, madres em perfil Z ou C e contraventamento, incluindo pintura anticorrosiva' },

      // COBERTURA (painel sandwich)
      [`painel_sandwich_${cobertura_mm}`]: { qtd: area_cobertura, unidade: 'm²', descricao: `Painel sandwich de ${cobertura_mm}mm com face exterior em chapa de aço lacada e núcleo de poliuretano/PIR, incluindo fixações, remates e vedação de juntas` },
      caleiras_industriais: { qtd: comprimento_caleiras, unidade: 'ml', descricao: 'Caleiras em chapa de zinco ou alumínio de secção industrial, incluindo suportes, uniões e ligação a tubos de queda DN110' },
      rufos: { qtd: perimetro * 0.4, unidade: 'ml', descricao: 'Rufos em chapa de alumínio lacado para remates de cobertura, empenas e cumeeira' },

      // REVESTIMENTO PAREDES EXTERIORES
      chapa_perfilada_parede: { qtd: area_paredes_ext, unidade: 'm²', descricao: 'Revestimento de paredes exteriores em chapa perfilada de aço galvanizado lacada, incluindo acessórios de fixação, cantos e remates de vãos' },

      // PORTÕES
      [`portao_industrial_${tipo_portao}`]: { qtd: num_portoes, unidade: 'un', descricao: `Portão industrial ${tipo_portao === 'enrolar' ? 'de enrolar' : 'seccionado'} motorizado com dimensões adequadas à nave (mínimo 4.0x4.5m), incluindo motor, comando remoto, dispositivos de segurança e quadro de controlo` },
      porta_pedestres: { qtd: Math.max(1, Math.ceil(area_bruta / 500)), unidade: 'un', descricao: 'Porta metálica para acesso pedestre com barra antipânico, mola aérea e fechadura de segurança' },

      // PISO INDUSTRIAL
      [`acabamento_${acabamento_piso === 'epoxi' ? 'epoxi' : 'betao_polido'}`]: { qtd: area_bruta, unidade: 'm²', descricao: acabamento_piso === 'epoxi' ? 'Acabamento de pavimento em resina epóxi bicomponente antiderrapante, incluindo primário, camada de regularização e acabamento de cor' : 'Acabamento de pavimento em betão polido mecanicamente (helicóptero), incluindo endurecedor de superfície e tratamento antipó' },
      juntas_dilatacao: { qtd: juntas_ml, unidade: 'ml', descricao: 'Juntas de dilatação em pavimento industrial com selante de poliuretano flexível, incluindo corte, limpeza e aplicação' },

      // ELÉTRICA BÁSICA
      iluminacao_industrial_led: { qtd: area_bruta, unidade: 'm²', descricao: 'Iluminação industrial em campânulas LED de alta eficiência (150lm/W), incluindo suportes de suspensão, cablagem e quadro de comando com sensor crepuscular' },
      quadro_eletrico_trifasico: { qtd: 1, unidade: 'un', descricao: 'Quadro eléctrico trifásico com protecções diferenciais e magnetotérmicas, incluindo barramento, bornes e esquema eléctrico certificado' },
      tomadas_industriais: { qtd: Math.max(4, Math.ceil(area_bruta / 100)), unidade: 'un', descricao: 'Tomadas industriais trifásicas (3P+N+T) 16A/32A IP44 em caixa estanque, incluindo cablagem e protecção individual' },
      certificacao_eletrica: { qtd: 1, unidade: 'un', descricao: 'Certificação da instalação eléctrica por técnico DGEG, incluindo ensaios e emissão de certificado' },

      // PINTURA EXTERIOR
      pintura_exterior: { qtd: area_paredes_ext * 0.3, unidade: 'm²', descricao: 'Pintura exterior de elementos metálicos e remates com tinta acrílica, incluindo preparação de superfícies' },

      // LIGAÇÕES EXTERNAS
      ramal_agua: { qtd: 1, unidade: 'vg', descricao: 'Ramal de ligação à rede pública de água, incluindo vala, tubagem PEAD, válvulas e contador' },
      ligacao_eletrica_trifasica: { qtd: 1, unidade: 'vg', descricao: 'Ramal de ligação à rede eléctrica trifásica (E-Redes), incluindo cabo de alimentação, caixa de contagem e portinhola' },

      // WC SOCIAL (se aplicável)
      ...(tem_wc_social ? {
        wc_social_completo: { qtd: 1, unidade: 'un', descricao: 'WC social completo com sanita, lavatório, torneira, espelho, acessórios, revestimento cerâmico, canalização e ventilação' },
      } : {}),

      // DIVERSOS
      limpeza_obra: { qtd: area_bruta, unidade: 'm²', descricao: 'Limpeza final de obra, incluindo remoção de entulhos e resíduos' },
      estaleiro: { qtd: 1, unidade: 'vg', descricao: 'Montagem, manutenção e desmontagem de estaleiro de obra' },
    }
  };
}

function calcularPerimetro(area, formato) {
  switch (formato) {
    case 'L-shaped': return Math.sqrt(area) * 5.2;
    case 'irregular': return Math.sqrt(area) * 4.8;
    default: return Math.sqrt(area) * 4.2; // rectangular (mais comum em armazéns)
  }
}

// ============================================================
// ORÇAMENTO DETALHADO - ARMAZÉM
// ============================================================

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
    'INSTALAÇÃO ELÉTRICA': ['iluminacao_industrial_led', 'quadro_eletrico_trifasico', 'tomadas_industriais', 'certificacao_eletrica'],
    'LIGAÇÕES EXTERNAS': ['ramal_agua', 'ligacao_eletrica_trifasica'],
    ...(specs.tem_wc_social !== false ? { 'WC SOCIAL': ['wc_social_completo'] } : {}),
    'DIVERSOS': ['limpeza_obra', 'estaleiro'],
  };

  for (const [categoria, items] of Object.entries(categorias)) {
    let subtotalCustoCategoria = 0;
    const linhasCategoria = [];
    const margemAplicada = getMargemCategoria(categoria);

    for (const item of items) {
      const quantidade = mapa.quantidades[item];
      if (!quantidade || quantidade.qtd === 0) continue;

      const precoUnitCusto = PRECOS_UNITARIOS_ARM[item];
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
      const subtotalVendaCategoria = linhasCategoria.reduce((acc, item) => acc + item.valor_total, 0);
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
      tipo_obra: 'ARM',
      tipo_obra_nome: 'Armazém',
      area_bruta: specs.area_bruta || 500,
      pisos: specs.pisos || 1,
      pe_direito: specs.pe_direito || 6.0,
      num_portoes: specs.num_portoes || 1,
      tem_wc_social: specs.tem_wc_social !== false,
      acabamento_piso: acabamento_piso,
    },
    orcamento: linhas,
    resumo: {
      total_custo_direto: Math.round(totalCustoDireto * 100) / 100,
      total_proposta_venda: Math.round(totalVenda * 100) / 100,
      preco_m2_venda: Math.round((totalVenda / (specs.area_bruta || 500)) * 100) / 100,
      nota: "Armazém - Margens: Estrutura 35% | Acabamentos 30% | Diversos 25%"
    }
  };
}

module.exports = {
  PRECOS_UNITARIOS: PRECOS_UNITARIOS_ARM,
  calcularQuantidades,
  gerarOrcamentoDetalhado
};

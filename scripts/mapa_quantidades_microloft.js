
// ============================================================
// LSF Intelligence - MAPA DE QUANTIDADES: MICRO LOFT / STUDIO (MLF)
// Habitação compacta open-space: 1 WC, kitchenette, sem quartos separados
// Tipicamente 25-60m²
// ============================================================

const PRECOS_UNITARIOS_MLF = {
  // MOVIMENTO DE TERRAS
  escavacao: { preco: 15, unidade: 'm³' },
  aterro: { preco: 25, unidade: 'm³' },

  // FUNDAÇÕES
  sapata_betao: { preco: 120, unidade: 'm³' },
  laje_fundacao: { preco: 35, unidade: 'm²' },
  impermeabilizacao_fundacao: { preco: 22, unidade: 'm²' },

  // ESTRUTURA LSF
  estrutura_lsf_parede: { preco: 85, unidade: 'm²' },
  estrutura_lsf_cobertura: { preco: 95, unidade: 'm²' },

  // COBERTURA
  telha_ceramica: { preco: 35, unidade: 'm²' },
  painel_sandwich_50: { preco: 45, unidade: 'm²' },
  subtelha: { preco: 12, unidade: 'm²' },
  impermeabilizacao_cobertura: { preco: 40, unidade: 'm²' },
  caleiras: { preco: 32, unidade: 'ml' },
  rufos: { preco: 28, unidade: 'ml' },

  // ISOLAMENTOS
  isolamento_termico_parede: { preco: 28, unidade: 'm²' },
  isolamento_termico_cobertura: { preco: 35, unidade: 'm²' },
  etics: { preco: 50, unidade: 'm²' },

  // DIVISÓRIAS (só WC)
  gesso_cartonado_wc: { preco: 42, unidade: 'm²' },
  parede_exterior_osb: { preco: 45, unidade: 'm²' },
  gesso_cartonado_interior: { preco: 28, unidade: 'm²' },

  // REVESTIMENTOS
  pintura_interior: { preco: 10, unidade: 'm²' },
  pintura_exterior: { preco: 14, unidade: 'm²' },
  azulejo_wc: { preco: 45, unidade: 'm²' },

  // PAVIMENTOS
  betonilha: { preco: 18, unidade: 'm²' },
  pavimento_ceramico_wc: { preco: 45, unidade: 'm²' },
  pavimento_flutuante: { preco: 45, unidade: 'm²' },
  rodape: { preco: 8, unidade: 'ml' },

  // CARPINTARIAS
  porta_entrada: { preco: 1200, unidade: 'un' },
  porta_wc: { preco: 180, unidade: 'un' },
  janela_aluminio: { preco: 320, unidade: 'm²' },

  // ELÉTRICA
  instalacao_eletrica: { preco: 99, unidade: 'm²' },
  videoporteiro: { preco: 350, unidade: 'un' },
  certificacao_eletrica: { preco: 300, unidade: 'un' },

  // WC
  sanita_suspensa: { preco: 380, unidade: 'un' },
  lavatorio: { preco: 280, unidade: 'un' },
  base_duche: { preco: 420, unidade: 'un' },
  torneira_lavatorio: { preco: 120, unidade: 'un' },
  torneira_duche: { preco: 180, unidade: 'un' },
  movel_wc: { preco: 350, unidade: 'un' },
  espelho_wc: { preco: 120, unidade: 'un' },
  canalizacao_wc: { preco: 850, unidade: 'm²' },

  // KITCHENETTE
  kitchenette_modulo: { preco: 350, unidade: 'ml' },
  bancada_ml: { preco: 200, unidade: 'ml' },
  lava_loica: { preco: 180, unidade: 'un' },
  torneira_cozinha: { preco: 120, unidade: 'un' },
  exaustor: { preco: 250, unidade: 'un' },

  // AVAC
  ar_condicionado: { preco: 1100, unidade: 'un' },
  bomba_calor_acs: { preco: 3500, unidade: 'un' },

  // LIGAÇÕES
  ramal_agua: { preco: 900, unidade: 'vg' },
  ligacao_eletrica: { preco: 1500, unidade: 'vg' },
  ligacao_esgotos: { preco: 800, unidade: 'vg' },

  // DIVERSOS
  limpeza_obra: { preco: 6, unidade: 'm²' },
  estaleiro: { preco: 2500, unidade: 'vg' },
};

const MARGENS_MLF = {
  ESTRUTURA: 0.40,
  ACABAMENTO: 0.35,
  DIVERSOS: 0.30,
};

function getMargemCategoria(categoria) {
  const catEstrutura = ['ESTRUTURA LSF', 'FUNDAÇÕES', 'MOVIMENTO DE TERRAS', 'COBERTURA'];
  const catDiversos = ['DIVERSOS'];
  if (catEstrutura.includes(categoria)) return MARGENS_MLF.ESTRUTURA;
  if (catDiversos.includes(categoria)) return MARGENS_MLF.DIVERSOS;
  return MARGENS_MLF.ACABAMENTO;
}

function calcularQuantidades(specs) {
  const {
    area_bruta = 40,
    pe_direito = 2.7,
    formato = 'rectangular',
    cobertura_tipo = 'sandwich', // telha / sandwich
    num_janelas = 3,
    extras = []
  } = specs;

  const perimetro = Math.sqrt(area_bruta) * 4.2;
  const area_paredes_ext = perimetro * (pe_direito + 0.2);
  const area_cobertura = area_bruta * 1.10;
  const area_wc = 4; // WC compacto
  const kitchenette_ml = 2.5; // módulo compacto
  const area_pintura_int = area_paredes_ext + area_bruta; // paredes + tecto

  return {
    specs_input: specs,
    tipo_obra: 'MLF',
    tipo_obra_nome: 'Micro Loft / Studio',
    calculos_base: { perimetro, area_paredes_ext, area_cobertura, area_wc },
    quantidades: {
      // TERRAS
      escavacao: { qtd: area_bruta * 0.4, unidade: 'm³', descricao: 'Escavação para fundações' },
      aterro: { qtd: area_bruta * 0.15, unidade: 'm³', descricao: 'Aterro e compactação' },

      // FUNDAÇÕES
      sapata_betao: { qtd: perimetro * 0.4 * 0.4, unidade: 'm³', descricao: 'Sapatas em betão armado C25/30' },
      laje_fundacao: { qtd: area_bruta, unidade: 'm²', descricao: 'Laje de ensoleiramento com malha electrossoldada' },
      impermeabilizacao_fundacao: { qtd: area_bruta, unidade: 'm²', descricao: 'Impermeabilização de fundação' },

      // ESTRUTURA LSF
      estrutura_lsf_parede: { qtd: area_paredes_ext, unidade: 'm²', descricao: 'Estrutura LSF paredes exteriores em perfis galvanizados S350GD+Z275' },
      parede_exterior_osb: { qtd: area_paredes_ext, unidade: 'm²', descricao: 'OSB/3 12mm como contraventamento' },
      estrutura_lsf_cobertura: { qtd: area_cobertura, unidade: 'm²', descricao: 'Estrutura LSF cobertura' },

      // COBERTURA
      ...(cobertura_tipo === 'telha' ? {
        subtelha: { qtd: area_cobertura, unidade: 'm²', descricao: 'Subtelha impermeável' },
        telha_ceramica: { qtd: area_cobertura, unidade: 'm²', descricao: 'Telha cerâmica Lusa/Marselha' },
      } : {
        painel_sandwich_50: { qtd: area_cobertura, unidade: 'm²', descricao: 'Painel sandwich 50mm' },
      }),
      impermeabilizacao_cobertura: { qtd: area_cobertura, unidade: 'm²', descricao: 'Impermeabilização de cobertura' },
      caleiras: { qtd: perimetro * 0.4, unidade: 'ml', descricao: 'Caleiras em alumínio' },
      rufos: { qtd: perimetro * 0.2, unidade: 'ml', descricao: 'Rufos em alumínio' },

      // ISOLAMENTOS
      isolamento_termico_parede: { qtd: area_paredes_ext, unidade: 'm²', descricao: 'Lã de rocha 120mm entre montantes' },
      isolamento_termico_cobertura: { qtd: area_cobertura, unidade: 'm²', descricao: 'Isolamento térmico cobertura 150mm' },
      etics: { qtd: area_paredes_ext, unidade: 'm²', descricao: 'ETICS com EPS 60mm' },

      // DIVISÓRIAS (só WC - open space)
      gesso_cartonado_wc: { qtd: Math.sqrt(area_wc) * 4 * pe_direito, unidade: 'm²', descricao: 'Divisória WC em gesso cartonado hidrófugo duplo' },
      gesso_cartonado_interior: { qtd: area_paredes_ext + area_bruta, unidade: 'm²', descricao: 'Gesso cartonado interior (paredes e tecto)' },

      // REVESTIMENTOS
      azulejo_wc: { qtd: area_wc * 2.5, unidade: 'm²', descricao: 'Azulejo no WC (paredes)' },
      pintura_interior: { qtd: area_pintura_int * 1.5, unidade: 'm²', descricao: 'Pintura interior (paredes e tecto)' },
      pintura_exterior: { qtd: area_paredes_ext, unidade: 'm²', descricao: 'Pintura exterior sobre ETICS' },

      // PAVIMENTOS
      betonilha: { qtd: area_bruta, unidade: 'm²', descricao: 'Betonilha de regularização 5cm' },
      pavimento_ceramico_wc: { qtd: area_wc, unidade: 'm²', descricao: 'Pavimento cerâmico antiderrapante no WC' },
      pavimento_flutuante: { qtd: area_bruta - area_wc, unidade: 'm²', descricao: 'Pavimento flutuante laminado AC4' },
      rodape: { qtd: perimetro * 1.5, unidade: 'ml', descricao: 'Rodapé MDF 8cm' },

      // CARPINTARIAS
      porta_entrada: { qtd: 1, unidade: 'un', descricao: 'Porta de entrada segurança' },
      porta_wc: { qtd: 1, unidade: 'un', descricao: 'Porta WC MDF' },
      janela_aluminio: { qtd: num_janelas * 1.3, unidade: 'm²', descricao: 'Janelas alumínio/PVC vidro duplo com corte térmico' },

      // ELÉTRICA
      instalacao_eletrica: { qtd: area_bruta, unidade: 'm²', descricao: 'Instalação eléctrica completa' },
      videoporteiro: { qtd: 1, unidade: 'un', descricao: 'Videoporteiro com monitor' },
      certificacao_eletrica: { qtd: 1, unidade: 'un', descricao: 'Certificação DGEG' },

      // WC COMPLETO
      sanita_suspensa: { qtd: 1, unidade: 'un', descricao: 'Sanita suspensa com autoclismo encastrar' },
      lavatorio: { qtd: 1, unidade: 'un', descricao: 'Lavatório suspenso cerâmica' },
      base_duche: { qtd: 1, unidade: 'un', descricao: 'Base duche acrílica 90x90' },
      torneira_lavatorio: { qtd: 1, unidade: 'un', descricao: 'Torneira monocomando lavatório' },
      torneira_duche: { qtd: 1, unidade: 'un', descricao: 'Torneira monocomando duche' },
      movel_wc: { qtd: 1, unidade: 'un', descricao: 'Móvel WC suspenso' },
      espelho_wc: { qtd: 1, unidade: 'un', descricao: 'Espelho com LED' },
      canalizacao_wc: { qtd: area_wc, unidade: 'm²', descricao: 'Canalização águas e esgotos WC' },

      // KITCHENETTE
      kitchenette_modulo: { qtd: kitchenette_ml, unidade: 'ml', descricao: 'Módulos de kitchenette (inferior + superior) em MDF' },
      bancada_ml: { qtd: kitchenette_ml, unidade: 'ml', descricao: 'Bancada em granito/quartzo' },
      lava_loica: { qtd: 1, unidade: 'un', descricao: 'Lava-loiça inox encastrar' },
      torneira_cozinha: { qtd: 1, unidade: 'un', descricao: 'Torneira monocomando cozinha' },
      exaustor: { qtd: 1, unidade: 'un', descricao: 'Exaustor com conduta' },

      // AVAC
      ar_condicionado: { qtd: 1, unidade: 'un', descricao: 'Ar condicionado split inverter' },
      bomba_calor_acs: { qtd: 1, unidade: 'un', descricao: 'Bomba de calor AQS 100L' },

      // LIGAÇÕES
      ramal_agua: { qtd: 1, unidade: 'vg', descricao: 'Ramal de água' },
      ligacao_eletrica: { qtd: 1, unidade: 'vg', descricao: 'Ramal eléctrico' },
      ligacao_esgotos: { qtd: 1, unidade: 'vg', descricao: 'Ramal esgotos' },

      // DIVERSOS
      limpeza_obra: { qtd: area_bruta, unidade: 'm²', descricao: 'Limpeza final de obra' },
      estaleiro: { qtd: 1, unidade: 'vg', descricao: 'Estaleiro de obra' },
    }
  };
}

function gerarOrcamentoDetalhado(specs) {
  const mapa = calcularQuantidades(specs);
  const linhas = [];
  let totalCustoDireto = 0;
  let totalVenda = 0;

  const cobertura_tipo = specs.cobertura_tipo || 'sandwich';

  const categorias = {
    'MOVIMENTO DE TERRAS': ['escavacao', 'aterro'],
    'FUNDAÇÕES': ['sapata_betao', 'laje_fundacao', 'impermeabilizacao_fundacao'],
    'ESTRUTURA LSF': ['estrutura_lsf_parede', 'parede_exterior_osb', 'estrutura_lsf_cobertura'],
    'COBERTURA': cobertura_tipo === 'telha'
      ? ['subtelha', 'telha_ceramica', 'impermeabilizacao_cobertura', 'caleiras', 'rufos']
      : ['painel_sandwich_50', 'impermeabilizacao_cobertura', 'caleiras', 'rufos'],
    'ISOLAMENTOS': ['isolamento_termico_parede', 'isolamento_termico_cobertura', 'etics'],
    'DIVISÓRIAS E REVESTIMENTOS': ['gesso_cartonado_wc', 'gesso_cartonado_interior', 'azulejo_wc', 'pintura_interior', 'pintura_exterior'],
    'PAVIMENTOS': ['betonilha', 'pavimento_ceramico_wc', 'pavimento_flutuante', 'rodape'],
    'CAIXILHARIAS': ['porta_entrada', 'porta_wc', 'janela_aluminio'],
    'INSTALAÇÃO ELÉTRICA': ['instalacao_eletrica', 'videoporteiro', 'certificacao_eletrica'],
    'INSTALAÇÃO SANITÁRIA': ['sanita_suspensa', 'lavatorio', 'base_duche', 'torneira_lavatorio', 'torneira_duche', 'movel_wc', 'espelho_wc', 'canalizacao_wc'],
    'KITCHENETTE': ['kitchenette_modulo', 'bancada_ml', 'lava_loica', 'torneira_cozinha', 'exaustor'],
    'AVAC E AQS': ['ar_condicionado', 'bomba_calor_acs'],
    'LIGAÇÕES EXTERNAS': ['ramal_agua', 'ligacao_eletrica', 'ligacao_esgotos'],
    'DIVERSOS': ['limpeza_obra', 'estaleiro'],
  };

  for (const [categoria, items] of Object.entries(categorias)) {
    let subtotalCustoCategoria = 0;
    const linhasCategoria = [];
    const margemAplicada = getMargemCategoria(categoria);

    for (const item of items) {
      const quantidade = mapa.quantidades[item];
      if (!quantidade || quantidade.qtd === 0) continue;
      const precoUnitCusto = PRECOS_UNITARIOS_MLF[item];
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
      tipo_obra: 'MLF',
      tipo_obra_nome: 'Micro Loft / Studio',
      area_bruta: specs.area_bruta || 40,
      pe_direito: specs.pe_direito || 2.7,
    },
    orcamento: linhas,
    resumo: {
      total_custo_direto: Math.round(totalCustoDireto * 100) / 100,
      total_proposta_venda: Math.round(totalVenda * 100) / 100,
      preco_m2_venda: Math.round((totalVenda / (specs.area_bruta || 40)) * 100) / 100,
      nota: "Micro Loft - Margens: Estrutura 40% | Acabamentos 35% | Diversos 30%"
    }
  };
}

module.exports = { PRECOS_UNITARIOS: PRECOS_UNITARIOS_MLF, calcularQuantidades, gerarOrcamentoDetalhado };

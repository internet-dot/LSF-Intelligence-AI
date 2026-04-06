
// ============================================================
// LSF Intelligence - MAPA DE QUANTIDADES: ANEXO (ANX)
// Versão reduzida de habitação - estrutura + cobertura + acabamentos básicos
// Opcional: 1 WC, kitchenette
// ============================================================

const PRECOS_UNITARIOS_ANX = {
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

  // DIVISÓRIAS E REVESTIMENTOS
  gesso_cartonado: { preco: 28, unidade: 'm²' },
  parede_exterior_osb: { preco: 45, unidade: 'm²' },
  pintura_interior: { preco: 10, unidade: 'm²' },
  pintura_exterior: { preco: 14, unidade: 'm²' },

  // PAVIMENTOS
  betonilha: { preco: 18, unidade: 'm²' },
  pavimento_ceramico: { preco: 35, unidade: 'm²' },
  pavimento_flutuante: { preco: 45, unidade: 'm²' },
  rodape: { preco: 8, unidade: 'ml' },

  // CARPINTARIAS
  porta_entrada: { preco: 650, unidade: 'un' },
  porta_interior: { preco: 180, unidade: 'un' },
  janela_aluminio: { preco: 280, unidade: 'm²' },

  // ELÉTRICA
  instalacao_eletrica: { preco: 75, unidade: 'm²' },
  certificacao_eletrica: { preco: 300, unidade: 'un' },

  // WC (opcional)
  wc_completo: { preco: 2500, unidade: 'un' },
  canalizacao_wc: { preco: 850, unidade: 'm²' },

  // KITCHENETTE (opcional)
  kitchenette: { preco: 2200, unidade: 'un' },

  // LIGAÇÕES
  ramal_agua: { preco: 900, unidade: 'vg' },
  ligacao_eletrica: { preco: 1200, unidade: 'vg' },
  ligacao_esgotos: { preco: 800, unidade: 'vg' },

  // DIVERSOS
  limpeza_obra: { preco: 6, unidade: 'm²' },
  estaleiro: { preco: 2000, unidade: 'vg' },
};

const MARGENS_ANX = {
  ESTRUTURA: 0.40,
  ACABAMENTO: 0.35,
  DIVERSOS: 0.30,
};

function getMargemCategoria(categoria) {
  const catEstrutura = ['ESTRUTURA LSF', 'FUNDAÇÕES', 'COBERTURA'];
  const catDiversos = ['DIVERSOS'];
  if (catEstrutura.includes(categoria)) return MARGENS_ANX.ESTRUTURA;
  if (catDiversos.includes(categoria)) return MARGENS_ANX.DIVERSOS;
  return MARGENS_ANX.ACABAMENTO;
}

function calcularQuantidades(specs) {
  const {
    area_bruta = 25,
    pe_direito = 2.7,
    formato = 'rectangular',
    cobertura_tipo = 'sandwich', // telha / sandwich
    tem_wc = false,
    tem_kitchenette = false,
    num_janelas = 2,
    extras = []
  } = specs;

  const perimetro = Math.sqrt(area_bruta) * 4.2;
  const area_paredes_ext = perimetro * (pe_direito + 0.2);
  const area_cobertura = area_bruta * 1.10;
  const area_wc = tem_wc ? 4 : 0;

  return {
    specs_input: specs,
    tipo_obra: 'ANX',
    tipo_obra_nome: 'Anexo',
    calculos_base: { perimetro, area_paredes_ext, area_cobertura },
    quantidades: {
      // FUNDAÇÕES
      sapata_betao: { qtd: perimetro * 0.4 * 0.4, unidade: 'm³', descricao: 'Sapatas em betão armado C25/30 para fundação do anexo' },
      laje_fundacao: { qtd: area_bruta, unidade: 'm²', descricao: 'Laje de ensoleiramento geral com malha electrossoldada e acabamento afagado' },
      impermeabilizacao_fundacao: { qtd: area_bruta, unidade: 'm²', descricao: 'Impermeabilização de fundação com membrana betuminosa' },

      // ESTRUTURA LSF
      estrutura_lsf_parede: { qtd: area_paredes_ext, unidade: 'm²', descricao: 'Estrutura LSF em perfis galvanizados S350GD+Z275 para paredes exteriores' },
      parede_exterior_osb: { qtd: area_paredes_ext, unidade: 'm²', descricao: 'Painéis OSB/3 de 12mm como contraventamento' },
      estrutura_lsf_cobertura: { qtd: area_cobertura, unidade: 'm²', descricao: 'Estrutura LSF para cobertura' },

      // COBERTURA
      ...(cobertura_tipo === 'telha' ? {
        subtelha: { qtd: area_cobertura, unidade: 'm²', descricao: 'Membrana de subtelha impermeável' },
        telha_ceramica: { qtd: area_cobertura, unidade: 'm²', descricao: 'Telha cerâmica tipo Lusa/Marselha' },
      } : {
        painel_sandwich_50: { qtd: area_cobertura, unidade: 'm²', descricao: 'Painel sandwich 50mm para cobertura' },
      }),
      impermeabilizacao_cobertura: { qtd: area_cobertura, unidade: 'm²', descricao: 'Impermeabilização de cobertura' },
      caleiras: { qtd: perimetro * 0.4, unidade: 'ml', descricao: 'Caleiras em alumínio' },
      rufos: { qtd: perimetro * 0.2, unidade: 'ml', descricao: 'Rufos em alumínio' },

      // ISOLAMENTOS
      isolamento_termico_parede: { qtd: area_paredes_ext, unidade: 'm²', descricao: 'Lã de rocha 80mm entre montantes LSF' },
      isolamento_termico_cobertura: { qtd: area_cobertura, unidade: 'm²', descricao: 'Isolamento térmico cobertura 100mm' },
      etics: { qtd: area_paredes_ext, unidade: 'm²', descricao: 'Sistema ETICS com EPS 40mm' },

      // REVESTIMENTOS
      gesso_cartonado: { qtd: area_paredes_ext + area_bruta, unidade: 'm²', descricao: 'Gesso cartonado em paredes interiores e tecto' },
      pintura_interior: { qtd: (area_paredes_ext + area_bruta) * 1.1, unidade: 'm²', descricao: 'Pintura interior (paredes e tecto)' },
      pintura_exterior: { qtd: area_paredes_ext, unidade: 'm²', descricao: 'Pintura exterior acrílica sobre ETICS' },

      // PAVIMENTOS
      betonilha: { qtd: area_bruta, unidade: 'm²', descricao: 'Betonilha de regularização 5cm' },
      ...(tem_wc ? {
        pavimento_ceramico: { qtd: area_wc, unidade: 'm²', descricao: 'Pavimento cerâmico no WC' },
        pavimento_flutuante: { qtd: area_bruta - area_wc, unidade: 'm²', descricao: 'Pavimento flutuante laminado AC4' },
      } : {
        pavimento_flutuante: { qtd: area_bruta, unidade: 'm²', descricao: 'Pavimento flutuante laminado AC4' },
      }),
      rodape: { qtd: perimetro * 1.5, unidade: 'ml', descricao: 'Rodapé MDF lacado 8cm' },

      // CARPINTARIAS
      porta_entrada: { qtd: 1, unidade: 'un', descricao: 'Porta de entrada em alumínio/aço com fechadura de segurança' },
      ...(tem_wc || tem_kitchenette ? {
        porta_interior: { qtd: (tem_wc ? 1 : 0) + (tem_kitchenette ? 0 : 0), unidade: 'un', descricao: 'Porta interior MDF' },
      } : {}),
      janela_aluminio: { qtd: num_janelas * 1.2, unidade: 'm²', descricao: 'Janela alumínio com vidro duplo' },

      // ELÉTRICA
      instalacao_eletrica: { qtd: area_bruta, unidade: 'm²', descricao: 'Instalação eléctrica completa (tomadas, iluminação, quadro)' },
      certificacao_eletrica: { qtd: 1, unidade: 'un', descricao: 'Certificação eléctrica DGEG' },

      // WC
      ...(tem_wc ? {
        wc_completo: { qtd: 1, unidade: 'un', descricao: 'WC completo: sanita, lavatório, base duche, torneiras, revestimento cerâmico' },
        canalizacao_wc: { qtd: area_wc, unidade: 'm²', descricao: 'Canalização de águas e esgotos para WC' },
      } : {}),

      // KITCHENETTE
      ...(tem_kitchenette ? {
        kitchenette: { qtd: 1, unidade: 'un', descricao: 'Kitchenette completa: módulo com lava-loiça, torneira, 2 placas, mini-frigorífico, exaustor' },
      } : {}),

      // LIGAÇÕES
      ramal_agua: { qtd: (tem_wc || tem_kitchenette) ? 1 : 0, unidade: 'vg', descricao: 'Ramal de ligação à rede de água' },
      ligacao_eletrica: { qtd: 1, unidade: 'vg', descricao: 'Ramal eléctrico' },
      ...(tem_wc ? {
        ligacao_esgotos: { qtd: 1, unidade: 'vg', descricao: 'Ligação à rede de esgotos' },
      } : {}),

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
  const tem_wc = specs.tem_wc || false;
  const tem_kitchenette = specs.tem_kitchenette || false;

  const categorias = {
    'FUNDAÇÕES': ['sapata_betao', 'laje_fundacao', 'impermeabilizacao_fundacao'],
    'ESTRUTURA LSF': ['estrutura_lsf_parede', 'parede_exterior_osb', 'estrutura_lsf_cobertura'],
    'COBERTURA': cobertura_tipo === 'telha'
      ? ['subtelha', 'telha_ceramica', 'impermeabilizacao_cobertura', 'caleiras', 'rufos']
      : ['painel_sandwich_50', 'impermeabilizacao_cobertura', 'caleiras', 'rufos'],
    'ISOLAMENTOS': ['isolamento_termico_parede', 'isolamento_termico_cobertura', 'etics'],
    'REVESTIMENTOS': ['gesso_cartonado', 'pintura_interior', 'pintura_exterior'],
    'PAVIMENTOS': ['betonilha', 'pavimento_ceramico', 'pavimento_flutuante', 'rodape'],
    'CAIXILHARIAS': ['porta_entrada', 'porta_interior', 'janela_aluminio'],
    'INSTALAÇÃO ELÉTRICA': ['instalacao_eletrica', 'certificacao_eletrica'],
    ...(tem_wc ? { 'INSTALAÇÃO SANITÁRIA': ['wc_completo', 'canalizacao_wc'] } : {}),
    ...(tem_kitchenette ? { 'KITCHENETTE': ['kitchenette'] } : {}),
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
      const precoUnitCusto = PRECOS_UNITARIOS_ANX[item];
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
      tipo_obra: 'ANX',
      tipo_obra_nome: 'Anexo',
      area_bruta: specs.area_bruta || 25,
      pe_direito: specs.pe_direito || 2.7,
      tem_wc: tem_wc,
      tem_kitchenette: tem_kitchenette,
    },
    orcamento: linhas,
    resumo: {
      total_custo_direto: Math.round(totalCustoDireto * 100) / 100,
      total_proposta_venda: Math.round(totalVenda * 100) / 100,
      preco_m2_venda: Math.round((totalVenda / (specs.area_bruta || 25)) * 100) / 100,
      nota: "Anexo - Margens: Estrutura 40% | Acabamentos 35% | Diversos 30%"
    }
  };
}

module.exports = { PRECOS_UNITARIOS: PRECOS_UNITARIOS_ANX, calcularQuantidades, gerarOrcamentoDetalhado };

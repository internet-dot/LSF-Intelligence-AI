
// ============================================================
// LSF Intelligence - MAPA DE QUANTIDADES PROFISSIONAL
// Sistema de orçamento por serviços separados
// ============================================================

/**
 * Este módulo calcula o orçamento DETALHADO por serviço,
 * não apenas um valor/m² geral. Cada item é calculado
 * com base nas especificações reais da casa.
 */

// ============================================================
// CONFIGURAÇÃO BASE - Preços Unitários (€)
// ============================================================

const PRECOS_UNITARIOS = {
  // MOVIMENTO DE TERRAS
  escavacao: { preco: 15, unidade: 'm³' },
  aterro: { preco: 25, unidade: 'm³' },
  transporte_vazadouro: { preco: 16, unidade: 'm³' },

  // FUNDAÇÕES
  sapata_betao: { preco: 120, unidade: 'm³' },
  laje_fundacao: { preco: 35, unidade: 'm²' },
  impermeabilizacao_fundacao: { preco: 22, unidade: 'm²' },

  // ESTRUTURA LSF
  estrutura_lsf_parede: { preco: 85, unidade: 'm²' },
  estrutura_lsf_cobertura: { preco: 95, unidade: 'm²' },
  laje_piso: { preco: 110, unidade: 'm²' },

  // COBERTURA
  estrutura_cobertura: { preco: 48, unidade: 'm²' },
  telha_ceramica: { preco: 35, unidade: 'm²' },
  subtelha: { preco: 12, unidade: 'm²' },
  impermeabilizacao_cobertura: { preco: 40, unidade: 'm²' },
  caleiras: { preco: 32, unidade: 'ml' },
  rufos: { preco: 28, unidade: 'ml' },

  // ISOLAMENTOS
  isolamento_termico_parede: { preco: 28, unidade: 'm²' },
  isolamento_termico_cobertura: { preco: 35, unidade: 'm²' },
  isolamento_acustico: { preco: 25, unidade: 'm²' },
  etics: { preco: 50, unidade: 'm²' },

  // ALVENARIAS E DIVISÓRIAS
  gesso_cartonado_simples: { preco: 28, unidade: 'm²' },
  gesso_cartonado_duplo: { preco: 42, unidade: 'm²' },
  parede_exterior_osb: { preco: 45, unidade: 'm²' },

  // REBOCOS E REVESTIMENTOS
  reboco_interior: { preco: 15, unidade: 'm²' },
  reboco_exterior: { preco: 22, unidade: 'm²' },
  estuque: { preco: 14, unidade: 'm²' },

  // PAVIMENTOS
  betonilha: { preco: 18, unidade: 'm²' },
  pavimento_ceramico_basico: { preco: 35, unidade: 'm²' },
  pavimento_ceramico_medio: { preco: 50, unidade: 'm²' },
  pavimento_ceramico_premium: { preco: 80, unidade: 'm²' },
  pavimento_madeira_flutuante: { preco: 45, unidade: 'm²' },
  pavimento_madeira_macica: { preco: 95, unidade: 'm²' },
  pavimento_vinilico: { preco: 35, unidade: 'm²' },
  rodape: { preco: 8, unidade: 'ml' },

  // REVESTIMENTO PAREDES
  pintura_interior: { preco: 10, unidade: 'm²' },
  pintura_exterior: { preco: 14, unidade: 'm²' },
  azulejo_basico: { preco: 35, unidade: 'm²' },
  azulejo_medio: { preco: 55, unidade: 'm²' },
  azulejo_premium: { preco: 85, unidade: 'm²' },

  // CARPINTARIAS
  porta_interior_basica: { preco: 180, unidade: 'un' },
  porta_interior_media: { preco: 280, unidade: 'un' },
  porta_interior_premium: { preco: 450, unidade: 'un' },
  porta_entrada: { preco: 1200, unidade: 'un' },
  porta_correr: { preco: 550, unidade: 'un' },
  roupeiro_ml: { preco: 450, unidade: 'ml' },

  // SERRALHARIAS
  janela_aluminio_basica: { preco: 280, unidade: 'm²' },
  janela_aluminio_termica: { preco: 380, unidade: 'm²' },
  janela_pvc: { preco: 320, unidade: 'm²' },
  portada_aluminio: { preco: 180, unidade: 'm²' },
  guarda_varanda: { preco: 120, unidade: 'ml' },
  portao_garagem: { preco: 2200, unidade: 'un' },

  // INSTALAÇÃO ELÉTRICA (€99/m² de área de construção)
  instalacao_eletrica: { preco: 99, unidade: 'm²' },
  videoporteiro: { preco: 450, unidade: 'un' },
  pre_instalacao_ac: { preco: 180, unidade: 'un' },
  certificacao_eletrica: { preco: 300, unidade: 'un' },

  // CANALIZAÇÃO (€850/m² de área de casa de banho - inclui águas, esgotos e pluviais)
  canalizacao_wc: { preco: 850, unidade: 'm²' },
  fossa_septica: { preco: 600, unidade: 'm³' },

  // LIGAÇÕES EXTERNAS (até 25 metros)
  ramal_agua_epal: { preco: 900, unidade: 'vg' },
  ligacao_eletrica_eredes: { preco: 1500, unidade: 'vg' },
  ligacao_gas: { preco: 700, unidade: 'vg' },

  // EQUIPAMENTOS SANITÁRIOS
  sanita_suspensa: { preco: 380, unidade: 'un' },
  sanita_chao: { preco: 220, unidade: 'un' },
  lavatorio_pousar: { preco: 180, unidade: 'un' },
  lavatorio_suspenso: { preco: 280, unidade: 'un' },
  base_duche_80x80: { preco: 320, unidade: 'un' },
  base_duche_100x80: { preco: 420, unidade: 'un' },
  banheira: { preco: 650, unidade: 'un' },
  torneira_lavatorio: { preco: 120, unidade: 'un' },
  torneira_duche: { preco: 180, unidade: 'un' },
  torneira_banheira: { preco: 250, unidade: 'un' },
  movel_wc: { preco: 450, unidade: 'un' },
  espelho_wc: { preco: 150, unidade: 'un' },
  toalheiro: { preco: 85, unidade: 'un' },

  // COZINHA
  bancada_granito_ml: { preco: 280, unidade: 'ml' },
  bancada_silestone_ml: { preco: 450, unidade: 'ml' },
  moveis_cozinha_basico: { preco: 250, unidade: 'ml' },
  moveis_cozinha_medio: { preco: 400, unidade: 'ml' },
  moveis_cozinha_premium: { preco: 650, unidade: 'ml' },

  // AVAC
  ar_condicionado_split: { preco: 1100, unidade: 'un' },
  ar_condicionado_multi: { preco: 2800, unidade: 'un' },
  bomba_calor: { preco: 5500, unidade: 'un' },
  piso_radiante: { preco: 45, unidade: 'm²' },
  radiador: { preco: 320, unidade: 'un' },
  vmc: { preco: 1800, unidade: 'un' },

  // ÁGUAS QUENTES SANITÁRIAS
  termoacumulador_80l: { preco: 380, unidade: 'un' },
  termoacumulador_150l: { preco: 550, unidade: 'un' },
  esquentador: { preco: 450, unidade: 'un' },
  painel_solar_termico: { preco: 2200, unidade: 'un' },

  // EXTERIORES
  pavimento_exterior_ceramico: { preco: 45, unidade: 'm²' },
  pavimento_deck: { preco: 90, unidade: 'm²' },
  relva_natural: { preco: 12, unidade: 'm²' },
  relva_sintetica: { preco: 35, unidade: 'm²' },
  muro_bloco: { preco: 58, unidade: 'm²' },
  vedacao_rede: { preco: 45, unidade: 'ml' },
  portao_entrada: { preco: 2800, unidade: 'un' },
  rega_automatica: { preco: 32, unidade: 'm²' },

  // PISCINA
  piscina_construcao: { preco: 420, unidade: 'm²' },
  piscina_equipamento: { preco: 5500, unidade: 'un' },
  piscina_revestimento: { preco: 75, unidade: 'm²' },

  // DIVERSOS
  limpeza_obra: { preco: 6, unidade: 'm²' },
  estaleiro: { preco: 3500, unidade: 'vg' }, // verba global
};

// ============================================================
// FÓRMULAS DE CÁLCULO DE QUANTIDADES
// ============================================================

/**
 * Calcula quantidades baseado nas especificações da casa
 * @param {Object} specs - Especificações da casa
 * @returns {Object} - Mapa de quantidades detalhado
 */
function calcularQuantidades(specs) {
  const {
    area_bruta = 150,        // m² área bruta
    area_util = 130,         // m² área útil
    pisos = 1,               // número de pisos
    quartos = 3,             // número de quartos
    wcs = 2,                 // casas de banho
    pe_direito = 2.8,        // altura pé direito (Padrão LSF 2.80)
    formato = 'rectangular', // formato da casa
    acabamento = 'medio',    // basico/medio/premium
    extras = []              // piscina, garagem, etc
  } = specs;

  // Cálculos derivados
  const perimetro = calcularPerimetro(area_bruta, formato);
  const area_paredes_ext = perimetro * pe_direito * pisos;
  const area_paredes_int = area_util * 0.8; // estimativa divisórias
  const area_tecto = area_bruta;
  const area_cobertura = area_bruta * 1.15; // inclinação
  const comprimento_caleiras = perimetro * 0.6;
  const num_janelas = quartos * 2 + wcs + 3; // estimativa
  const area_janelas = num_janelas * 1.5; // média 1.5m² por janela
  const num_portas_int = quartos + wcs + 2;
  const area_wc = wcs * 5; // média 5m² por WC
  const metros_cozinha = 4 + (area_util > 150 ? 2 : 0);
  
  // Área total de casas de banho (média 5m² por WC)
  // Usado para cálculo de canalização (€850/m² de WC)

  return {
    specs_input: specs,
    calculos_base: {
      perimetro,
      area_paredes_ext,
      area_paredes_int,
      area_cobertura,
      num_janelas,
      num_portas_int
    },
    quantidades: {
      // MOVIMENTO DE TERRAS
      escavacao: { qtd: area_bruta * 0.4, unidade: 'm³', descricao: 'Fornecimento e execução de escavação mecânica para abertura de caboucos de fundação, incluindo remoção e transporte de terras sobrantes a vazadouro autorizado' },
      aterro: { qtd: area_bruta * 0.15, unidade: 'm³', descricao: 'Fornecimento e execução de aterro com materiais seleccionados, incluindo espalhamento em camadas de 0,30m e compactação mecânica a 95% do ensaio Proctor' },

      // FUNDAÇÕES
      sapata_betao: { qtd: perimetro * 0.5 * 0.5, unidade: 'm³', descricao: 'Fornecimento e execução de sapatas em betão armado C25/30, incluindo cofragem, armadura em aço A500NR, vibração e cura do betão conforme projecto de estabilidade' },
      laje_fundacao: { qtd: area_bruta, unidade: 'm²', descricao: 'Fornecimento e execução de laje de ensoleiramento geral em betão armado C25/30, incluindo malha electrossoldada, cofragem periférica, juntas de dilatação e acabamento afagado' },
      impermeabilizacao_fundacao: { qtd: area_bruta, unidade: 'm²', descricao: 'Fornecimento e aplicação de sistema de impermeabilização de fundações com membrana betuminosa, incluindo primário de aderência e protecção mecânica' },

      // ESTRUTURA LSF
      estrutura_lsf_parede: { qtd: area_paredes_ext, unidade: 'm²', descricao: 'Fornecimento e montagem de estrutura em Light Steel Frame para paredes exteriores, em perfis de aço galvanizado S350GD+Z275, incluindo montantes, travessas, reforços de vãos e ligações conforme projecto de estabilidade' },
      estrutura_lsf_cobertura: { qtd: area_cobertura, unidade: 'm²', descricao: 'Fornecimento e montagem de estrutura LSF para cobertura, em perfis de aço galvanizado S350GD+Z275, incluindo asnas, madres, contraventamento e ligações conforme projecto de estabilidade' },
      laje_piso: { qtd: pisos > 1 ? area_bruta : 0, unidade: 'm²', descricao: 'Fornecimento e execução de laje de piso intermédio em sistema misto LSF, incluindo perfis estruturais, painel OSB, isolamento acústico e acabamento inferior em gesso cartonado' },

      // COBERTURA
      estrutura_cobertura: { qtd: area_cobertura, unidade: 'm²', descricao: 'Fornecimento e montagem de estrutura secundária de cobertura em madeira tratada, incluindo varas, ripas, contra-ripas e todos os elementos de fixação' },
      subtelha: { qtd: area_cobertura, unidade: 'm²', descricao: 'Fornecimento e aplicação de membrana de subtelha permeável ao vapor e impermeável à água, incluindo sobreposições e fixações mecânicas' },
      telha_ceramica: { qtd: area_cobertura, unidade: 'm²', descricao: 'Fornecimento e assentamento de telha cerâmica tipo Lusa ou Marselha, incluindo peças especiais de cumeeira, remate lateral e ventilação' },
      impermeabilizacao_cobertura: { qtd: area_cobertura, unidade: 'm²', descricao: 'Fornecimento e aplicação de sistema de impermeabilização de cobertura com membrana APP, incluindo primário e remates em platibandas e chaminés' },
      caleiras: { qtd: comprimento_caleiras, unidade: 'ml', descricao: 'Fornecimento e montagem de caleiras em alumínio lacado com secção adequada ao caudal de projecto, incluindo suportes, uniões, cantos e ligação a tubos de queda' },
      rufos: { qtd: perimetro * 0.3, unidade: 'ml', descricao: 'Fornecimento e montagem de rufos em chapa de alumínio lacado, incluindo dobragens, sobreposições e vedação com mástique de poliuretano' },

      // ISOLAMENTOS
      isolamento_termico_parede: { qtd: area_paredes_ext, unidade: 'm²', descricao: 'Fornecimento e aplicação de isolamento térmico em lã de rocha de 120mm de espessura com densidade mínima de 40kg/m³, entre montantes da estrutura LSF, conforme projecto de térmica' },
      isolamento_termico_cobertura: { qtd: area_cobertura, unidade: 'm²', descricao: 'Fornecimento e aplicação de isolamento térmico em lã de rocha de 150mm na cobertura, incluindo barreira de vapor pelo interior e membrana permeável ao vapor pelo exterior' },
      etics: { qtd: area_paredes_ext, unidade: 'm²', descricao: 'Fornecimento e execução de sistema ETICS (External Thermal Insulation Composite System) com EPS de 60mm, incluindo colagem, fixação mecânica, rede de fibra de vidro, camada de base e acabamento acrílico texturado' },

      // DIVISÓRIAS
      gesso_cartonado_duplo: { qtd: area_paredes_int * 2, unidade: 'm²', descricao: 'Fornecimento e montagem de paredes divisórias em gesso cartonado duplo (2 placas por face), com estrutura em perfis metálicos de 70mm, incluindo isolamento acústico em lã mineral de 50mm, tratamento de juntas e barramento' },
      parede_exterior_osb: { qtd: area_paredes_ext, unidade: 'm²', descricao: 'Fornecimento e aplicação de painéis OSB/3 de 12mm nas paredes exteriores como contraventamento estrutural, incluindo fixação mecânica aos montantes LSF e tratamento de juntas' },

      // REVESTIMENTOS PAREDES
      estuque: { qtd: (area_paredes_int + area_tecto) * 2, unidade: 'm²', descricao: 'Fornecimento e execução de barramento e estuque projectado em paredes interiores e tectos em gesso cartonado, incluindo lixagem e preparação para pintura' },
      pintura_interior: { qtd: (area_paredes_int + area_tecto) * 2.5, unidade: 'm²', descricao: 'Fornecimento e execução de pintura interior em tinta plástica de 1ª qualidade, incluindo uma demão de primário e duas demãos de acabamento, em paredes e tectos' },
      pintura_exterior: { qtd: area_paredes_ext, unidade: 'm²', descricao: 'Fornecimento e execução de pintura exterior em tinta acrílica elástica de 1ª qualidade, incluindo primário fixador e duas demãos de acabamento, com resistência à intempérie e raios UV' },
      [`azulejo_${acabamento}`]: { qtd: area_wc * 2.5, unidade: 'm²', descricao: 'Fornecimento e assentamento de revestimento cerâmico em paredes de casas de banho, incluindo argamassa de colagem, cruzetas, betumação de juntas e cortes' },

      // PAVIMENTOS
      betonilha: { qtd: area_util, unidade: 'm²', descricao: 'Fornecimento e execução de betonilha de regularização com espessura média de 5cm, armada com fibras, incluindo banda periférica de dilatação e acabamento para receber revestimento final' },
      [`pavimento_ceramico_${acabamento}`]: { qtd: area_wc + metros_cozinha * 2, unidade: 'm²', descricao: 'Fornecimento e assentamento de pavimento cerâmico em casas de banho e cozinha, incluindo argamassa de colagem flexível, cruzetas, betumação de juntas e cortes especiais' },
      pavimento_madeira_flutuante: { qtd: area_util - area_wc - metros_cozinha * 2, unidade: 'm²', descricao: 'Fornecimento e aplicação de pavimento flutuante em madeira laminada AC4 de 8mm, incluindo manta de isolamento acústico, rodapé, perfis de transição e juntas de dilatação' },
      rodape: { qtd: perimetro * 3, unidade: 'ml', descricao: 'Fornecimento e aplicação de rodapé em MDF lacado de 8cm de altura, incluindo cantos, cortes e fixação com cola e/ou pregos sem cabeça' },

      // CARPINTARIAS
      [`porta_interior_${acabamento}`]: { qtd: num_portas_int, unidade: 'un', descricao: 'Fornecimento e montagem de porta interior com aro em madeira maciça, folha em MDF revestida, incluindo dobradiças, fechadura, puxador e batentes' },
      porta_entrada: { qtd: 1, unidade: 'un', descricao: 'Fornecimento e montagem de porta de entrada de segurança com estrutura em aço, fechadura de segurança multiponto, cilindro europeu anti-bumping, aro reforçado e acabamento exterior resistente à intempérie' },
      roupeiro_ml: { qtd: quartos * 2, unidade: 'ml', descricao: 'Fornecimento e montagem de roupeiro embutido em MDF lacado, com portas de correr ou abrir, interior em melamina com prateleiras, varão e gavetas, incluindo ferragens e iluminação LED interior' },

      // SERRALHARIAS
      janela_aluminio_termica: { qtd: area_janelas, unidade: 'm²', descricao: 'Fornecimento e montagem de caixilharia em alumínio com corte térmico e vidro duplo (6+16+5mm com câmara de árgon), incluindo ferragens oscilo-batente, vedantes EPDM, soleira e remates exteriores' },
      portada_aluminio: { qtd: area_janelas * 0.7, unidade: 'm²', descricao: 'Fornecimento e montagem de portadas exteriores em alumínio lacado com lâminas orientáveis, incluindo calhas de guiamento, motor eléctrico e comando centralizado' },

      // INSTALAÇÃO ELÉTRICA (€99/m² de área de construção)
      instalacao_eletrica: { qtd: area_bruta, unidade: 'm²', descricao: 'Fornecimento e execução de instalação eléctrica completa, incluindo quadro eléctrico com protecções diferenciais e magnetotérmicas, pontos de iluminação, tomadas de usos gerais e especiais, cablagem em tubo VD, aparelhagem de manobra e ligação ao quadro de entrada' },
      videoporteiro: { qtd: 1, unidade: 'un', descricao: 'Fornecimento e instalação de sistema de videoporteiro com monitor interior a cores, botoneira exterior anti-vandalismo com câmara e trinco eléctrico, incluindo cablagem e programação' },
      certificacao_eletrica: { qtd: 1, unidade: 'un', descricao: 'Certificação da instalação eléctrica por técnico responsável inscrito na DGEG, incluindo ensaios de isolamento, continuidade e emissão de certificado de exploração' },

      // CANALIZAÇÃO (€850/m² de área de casa de banho)
      canalizacao_wc: { qtd: area_wc, unidade: 'm²', descricao: 'Fornecimento e execução de rede completa de canalização de águas frias e quentes em tubo multicamada, rede de esgotos em PVC e águas pluviais, incluindo acessórios, válvulas de seccionamento, sifões, caixas de visita e ensaios de estanqueidade' },

      // EQUIPAMENTOS SANITÁRIOS
      sanita_suspensa: { qtd: wcs, unidade: 'un', descricao: 'Fornecimento e montagem de sanita suspensa em cerâmica branca com autoclismo de encastrar de dupla descarga, incluindo estrutura de suporte, placa de comando e todas as ligações hidráulicas' },
      lavatorio_suspenso: { qtd: wcs, unidade: 'un', descricao: 'Fornecimento e montagem de lavatório suspenso em cerâmica branca, incluindo suportes de fixação em aço inox, sifão cromado, válvula de escoamento e ligações de água' },
      base_duche_100x80: { qtd: wcs, unidade: 'un', descricao: 'Fornecimento e montagem de base de duche em acrílico reforçado com fibra de vidro (100x80cm), incluindo válvula de escoamento, sifão e impermeabilização do contorno' },
      torneira_lavatorio: { qtd: wcs, unidade: 'un', descricao: 'Fornecimento e montagem de torneira misturadora monocomando para lavatório, em latão cromado com cartucho cerâmico, incluindo flexíveis de ligação e válvulas de esquadria' },
      torneira_duche: { qtd: wcs, unidade: 'un', descricao: 'Fornecimento e montagem de torneira misturadora monocomando para duche com chuveiro de mão e suporte deslizante em barra, incluindo flexível e ligações encastradas' },
      movel_wc: { qtd: wcs, unidade: 'un', descricao: 'Fornecimento e montagem de móvel de casa de banho suspenso em MDF hidrófugo com acabamento lacado, incluindo tampo, gavetas com amortecedores e puxadores' },
      espelho_wc: { qtd: wcs, unidade: 'un', descricao: 'Fornecimento e montagem de espelho de casa de banho com iluminação LED integrada e sistema anti-embaciamento, incluindo fixações ocultas' },

      // COZINHA
      bancada_granito_ml: { qtd: metros_cozinha, unidade: 'ml', descricao: 'Fornecimento e montagem de bancada em granito polido com 3cm de espessura, incluindo recortes para lava-loiça e placa, remate de parede (copete) e acabamento de bordos' },
      [`moveis_cozinha_${acabamento}`]: { qtd: metros_cozinha, unidade: 'ml', descricao: 'Fornecimento e montagem de móveis de cozinha superiores e inferiores em MDF com acabamento termo-laminado, incluindo portas com dobradiças de fecho suave, gavetas com corrediças telescópicas, puxadores e iluminação LED sob móveis superiores' },

      // ÁGUA QUENTE
      bomba_calor: { qtd: 1, unidade: 'un', descricao: 'Fornecimento e instalação de bomba de calor para AQS (águas quentes sanitárias) com depósito de 200L, COP mínimo de 3.0, incluindo válvula de segurança, vaso de expansão, ligações hidráulicas e eléctrica e colocação em serviço' },

      // DIVERSOS
      limpeza_obra: { qtd: area_bruta, unidade: 'm²', descricao: 'Limpeza geral final de obra, incluindo remoção de entulhos e resíduos de construção, limpeza de vidros, caixilharias, pavimentos e equipamentos sanitários, com remoção a vazadouro autorizado' },
      estaleiro: { qtd: 1, unidade: 'vg', descricao: 'Montagem, manutenção e desmontagem de estaleiro de obra, incluindo vedação do perímetro, instalações provisórias de água e electricidade, contentor de escritório, instalações sanitárias e placa de obra conforme regulamento' },

      // LIGAÇÕES EXTERNAS (até 25 metros)
      ramal_agua_epal: { qtd: 1, unidade: 'vg', descricao: 'Fornecimento e execução de ramal de ligação à rede pública de abastecimento de água (EPAL/câmara municipal), incluindo abertura e tapamento de vala, tubagem em PEAD, válvulas de seccionamento, contador e todos os acessórios, até 25 metros' },
      ligacao_eletrica_eredes: { qtd: 1, unidade: 'vg', descricao: 'Fornecimento e execução de ramal de ligação à rede eléctrica pública (E-Redes), incluindo abertura e tapamento de vala, cabo de alimentação, caixa de contagem, quadro de entrada e portinhola, até 25 metros' },
      ligacao_gas: { qtd: 1, unidade: 'vg', descricao: 'Fornecimento e execução de ramal de ligação à rede de gás natural, incluindo abertura e tapamento de vala, tubagem em polietileno, válvula de corte geral, contador e ensaio de estanqueidade, até 25 metros' },
    }
  };
}

function calcularPerimetro(area, formato) {
  // Estimativa do perímetro baseado na área e formato
  switch (formato) {
    case 'L-shaped':
      return Math.sqrt(area) * 5.5; // L tem mais perímetro
    case 'U-shaped':
      return Math.sqrt(area) * 6;
    case 'irregular':
      return Math.sqrt(area) * 5;
    default: // rectangular
      return Math.sqrt(area) * 4.2;
  }
}

// ============================================================
// GERADOR DE ORÇAMENTO DETALHADO
// ============================================================


// ============================================================
// CONFIGURAÇÃO DE MARGENS (Regra de Negócio)
// ============================================================
const MARGENS = {
  ESTRUTURA: 0.40,    // Risco alto aço
  ACABAMENTO: 0.35,   // Padrão
  DIVERSOS: 0.30,     // Mão de obra / Estaleiro
};

/**
 * Define qual margem aplicar para cada categoria
 */
function getMargemCategoria(categoria) {
  const catEstrutura = ['ESTRUTURA LSF', 'FUNDAÇÕES', 'MOVIMENTO DE TERRAS', 'COBERTURA'];
  const catDiversos = ['DIVERSOS'];
  
  if (catEstrutura.includes(categoria)) return MARGENS.ESTRUTURA;
  if (catDiversos.includes(categoria)) return MARGENS.DIVERSOS;
  return MARGENS.ACABAMENTO; // Default 35%
}

/**
 * Gera orçamento completo com todos os serviços
 * @param {Object} specs - Especificações da casa
 * @returns {Object} - Orçamento detalhado
 */
function gerarOrcamentoDetalhado(specs) {
  const mapa = calcularQuantidades(specs);
  const linhas = [];
  let totalCustoDireto = 0;
  let totalVenda = 0;
  
  // Agrupar por categorias
  const categorias = {
    'MOVIMENTO DE TERRAS': ['escavacao', 'aterro'],
    'FUNDAÇÕES': ['sapata_betao', 'laje_fundacao', 'impermeabilizacao_fundacao'],
    'ESTRUTURA LSF': ['estrutura_lsf_parede', 'estrutura_lsf_cobertura', 'laje_piso'],
    'COBERTURA': ['estrutura_cobertura', 'subtelha', 'telha_ceramica', 'impermeabilizacao_cobertura', 'caleiras', 'rufos'],
    'ISOLAMENTOS': ['isolamento_termico_parede', 'isolamento_termico_cobertura', 'etics'],
    'DIVISÓRIAS': ['gesso_cartonado_duplo', 'parede_exterior_osb'],
    'REVESTIMENTOS': ['estuque', 'pintura_interior', 'pintura_exterior'],
    'PAVIMENTOS': ['betonilha', 'rodape'],
    'CARPINTARIAS': ['porta_entrada', 'roupeiro_ml'],
    'SERRALHARIAS': ['janela_aluminio_termica', 'portada_aluminio'],
    'INSTALAÇÃO ELÉTRICA': ['instalacao_eletrica', 'videoporteiro', 'certificacao_eletrica'],
    'CANALIZAÇÃO': ['canalizacao_wc'],
    'LIGAÇÕES EXTERNAS': ['ramal_agua_epal', 'ligacao_eletrica_eredes', 'ligacao_gas'],
    'EQUIPAMENTOS SANITÁRIOS': ['sanita_suspensa', 'lavatorio_suspenso', 'base_duche_100x80', 'torneira_lavatorio', 'torneira_duche', 'movel_wc', 'espelho_wc'],
    'COZINHA': ['bancada_granito_ml'],
    'ÁGUA QUENTE': ['bomba_calor'],
    'DIVERSOS': ['limpeza_obra', 'estaleiro']
  };

  for (const [categoria, items] of Object.entries(categorias)) {
    let subtotalCustoCategoria = 0;
    const linhasCategoria = [];
    const margemAplicada = getMargemCategoria(categoria);

    for (const item of items) {
      // Procurar o item no mapa (pode ter sufixo de acabamento)
      let itemKey = item;
      let quantidade = mapa.quantidades[item];
      
      if (!quantidade) {
        // Tentar com sufixo de acabamento
        const acabamento = specs.acabamento || 'medio';
        itemKey = `${item}_${acabamento}`;
        quantidade = mapa.quantidades[itemKey];
      }
      
      if (!quantidade || quantidade.qtd === 0) continue;

      const precoUnitCusto = PRECOS_UNITARIOS[itemKey] || PRECOS_UNITARIOS[item];
      if (!precoUnitCusto) continue;

      // Cálculo de Custo e Venda
      const custoTotalItem = quantidade.qtd * precoUnitCusto.preco;
      const precoVendaUnitario = precoUnitCusto.preco * (1 + margemAplicada);
      const vendaTotalItem = quantidade.qtd * precoVendaUnitario;

      subtotalCustoCategoria += custoTotalItem;

      linhasCategoria.push({
        codigo: itemKey.toUpperCase(),
        descricao: quantidade.descricao,
        quantidade: Math.round(quantidade.qtd * 100) / 100,
        unidade: quantidade.unidade,
        preco_unitario_venda: Math.round(precoVendaUnitario * 100) / 100,
        valor_total: Math.round(vendaTotalItem * 100) / 100
      });
    }

    // Adicionar items dinâmicos (com sufixo acabamento)
    for (const [key, quantidade] of Object.entries(mapa.quantidades)) {
      if (quantidade.qtd === 0) continue;
      
      // Verificar se já foi processado
      const baseKey = key.replace(/_basico$|_medio$|_premium$/, '');
      const jaProcessado = items.some(i => i === key || i === baseKey);
      if (jaProcessado) continue;

      // Verificar se pertence a esta categoria
      const precoUnitCusto = PRECOS_UNITARIOS[key];
      if (!precoUnitCusto) continue;

      // Mapear para categoria correta - Lógica simplificada de verificação
      let pertence = false;
      if (key.includes('azulejo') && categoria === 'REVESTIMENTOS') pertence = true;
      if (key.includes('pavimento_ceramico') && categoria === 'PAVIMENTOS') pertence = true;
      if (key.includes('pavimento_madeira') && categoria === 'PAVIMENTOS') pertence = true;
      if (key.includes('porta_interior') && categoria === 'CARPINTARIAS') pertence = true;
      if (key.includes('moveis_cozinha') && categoria === 'COZINHA') pertence = true;

      if (pertence) {
        const custoTotalItem = quantidade.qtd * precoUnitCusto.preco;
        const precoVendaUnitario = precoUnitCusto.preco * (1 + margemAplicada);
        const vendaTotalItem = quantidade.qtd * precoVendaUnitario;

        subtotalCustoCategoria += custoTotalItem;
        
        linhasCategoria.push({
          codigo: key.toUpperCase(),
          descricao: quantidade.descricao,
          quantidade: Math.round(quantidade.qtd * 100) / 100,
          unidade: quantidade.unidade,
          preco_unitario_venda: Math.round(precoVendaUnitario * 100) / 100,
          valor_total: Math.round(vendaTotalItem * 100) / 100
        });
      }
    }

    if (linhasCategoria.length > 0) {
      // Subtotal de Venda desta categoria
      const subtotalVendaCategoria = linhasCategoria.reduce((acc, item) => acc + item.valor_total, 0);

      linhas.push({
        categoria: categoria,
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
      area_bruta: specs.area_bruta || 150,
      area_util: specs.area_util || 130,
      pisos: specs.pisos || 1,
      quartos: specs.quartos || 3,
      wcs: specs.wcs || 2,
      acabamento: specs.acabamento || 'medio'
    },
    orcamento: linhas,
    resumo: {
      total_custo_direto: Math.round(totalCustoDireto * 100) / 100,
      total_proposta_venda: Math.round(totalVenda * 100) / 100,
      preco_m2_venda: Math.round((totalVenda / (specs.area_bruta || 150)) * 100) / 100,
      nota: "Valores com margens diferenciadas por categoria (Estrutura 40% | Acabamentos 35% | Diversos 30%)"
    }
  };
}

// ============================================================
// EXPORTAR PARA N8N / MCP
// ============================================================

module.exports = {
  PRECOS_UNITARIOS,
  calcularQuantidades,
  gerarOrcamentoDetalhado
};

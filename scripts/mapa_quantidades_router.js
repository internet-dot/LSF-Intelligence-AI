
// ============================================================
// LSF Intelligence - ROUTER DE TIPO DE OBRA
// Despacha para o mapa de quantidades correcto baseado no tipo_obra
// ============================================================

/**
 * Tipos de obra suportados:
 *
 * | Código | Nome                  | Mapa                           |
 * |--------|-----------------------|--------------------------------|
 * | HAB    | Habitação (T1-T5)     | mapa_quantidades.js            |
 * | ARM    | Armazém               | mapa_quantidades_armazem.js    |
 * | PAV    | Pavilhão Industrial   | mapa_quantidades_pavilhao.js   |
 * | GAR    | Garagem               | mapa_quantidades_garagem.js    |
 * | ANX    | Anexo                 | mapa_quantidades_anexo.js      |
 * | MUR    | Muro / Vedação        | mapa_quantidades_muro.js       |
 * | COB    | Cobertura / Telhado   | mapa_quantidades_cobertura.js  |
 * | MLF    | Micro Loft / Studio   | mapa_quantidades_microloft.js  |
 */

const mapaHAB = require('./mapa_quantidades');
const mapaARM = require('./mapa_quantidades_armazem');
const mapaPAV = require('./mapa_quantidades_pavilhao');
const mapaGAR = require('./mapa_quantidades_garagem');
const mapaANX = require('./mapa_quantidades_anexo');
const mapaMUR = require('./mapa_quantidades_muro');
const mapaCOB = require('./mapa_quantidades_cobertura');
const mapaMLF = require('./mapa_quantidades_microloft');

// Registo de todos os tipos
const TIPOS_OBRA = {
  HAB: { nome: 'Habitação',            modulo: mapaHAB, descricao: 'Moradia unifamiliar T1-T5' },
  ARM: { nome: 'Armazém',              modulo: mapaARM, descricao: 'Armazém / Nave logística' },
  PAV: { nome: 'Pavilhão Industrial',  modulo: mapaPAV, descricao: 'Pavilhão industrial com zona social' },
  GAR: { nome: 'Garagem',              modulo: mapaGAR, descricao: 'Garagem individual ou box' },
  ANX: { nome: 'Anexo',                modulo: mapaANX, descricao: 'Anexo / dependência' },
  MUR: { nome: 'Muro / Vedação',       modulo: mapaMUR, descricao: 'Muro de vedação com portão' },
  COB: { nome: 'Cobertura / Telhado',  modulo: mapaCOB, descricao: 'Cobertura nova ou reabilitação' },
  MLF: { nome: 'Micro Loft / Studio',  modulo: mapaMLF, descricao: 'Micro loft / studio compacto' },
};

/**
 * Detecta automaticamente o tipo de obra a partir do texto do lead
 * @param {string} texto - Texto do lead ou descrição do projecto
 * @returns {string} - Código do tipo de obra (HAB, ARM, PAV, etc.)
 */
function detectarTipoObra(texto) {
  if (!texto) return 'HAB';
  const t = texto.toLowerCase();

  // Ordem importa: mais específico primeiro
  if (t.includes('armazém') || t.includes('armazem') || t.includes('nave') || t.includes('warehouse'))
    return 'ARM';
  if (t.includes('pavilhão') || t.includes('pavilhao') || t.includes('industrial') || t.includes('fábrica') || t.includes('fabrica'))
    return 'PAV';
  if (t.includes('garagem') || t.includes('garage') || t.includes('box '))
    return 'GAR';
  if (t.includes('micro loft') || t.includes('studio') || t.includes('estúdio') || t.includes('estudio') || t.includes('loft'))
    return 'MLF';
  if (t.includes('anexo') || t.includes('dependência') || t.includes('dependencia') || t.includes('barracão') || t.includes('barracao'))
    return 'ANX';
  if (t.includes('muro') || t.includes('vedação') || t.includes('vedacao') || t.includes('muralha') || t.includes('cerca'))
    return 'MUR';
  if ((t.includes('cobertura') || t.includes('telhado') || t.includes('telha')) && !t.includes('moradia') && !t.includes('habitação'))
    return 'COB';

  // Detecção por área (armazéns tipicamente >300m²)
  const areaMatch = t.match(/(\d{3,5})\s*m[²2]/);
  if (areaMatch) {
    const area = parseInt(areaMatch[1]);
    if (area >= 500 && !t.includes('moradia') && !t.includes('habitação') && !t.includes('habitacao') && !t.includes('casa'))
      return 'ARM';
  }

  return 'HAB'; // default
}

/**
 * Obtém o módulo de mapa de quantidades para um tipo de obra
 * @param {string} tipo_obra - Código do tipo (HAB, ARM, PAV, etc.)
 * @returns {Object} - Módulo com calcularQuantidades e gerarOrcamentoDetalhado
 */
function getMapaQuantidades(tipo_obra) {
  const tipo = TIPOS_OBRA[tipo_obra];
  if (!tipo) {
    console.warn(`Tipo de obra '${tipo_obra}' não reconhecido, usando HAB`);
    return TIPOS_OBRA.HAB.modulo;
  }
  return tipo.modulo;
}

/**
 * Gera orçamento detalhado para qualquer tipo de obra
 * @param {string} tipo_obra - Código do tipo (HAB, ARM, PAV, etc.)
 * @param {Object} specs - Especificações específicas do tipo
 * @returns {Object} - Orçamento detalhado completo
 */
function gerarOrcamento(tipo_obra, specs) {
  const modulo = getMapaQuantidades(tipo_obra);
  return modulo.gerarOrcamentoDetalhado(specs);
}

/**
 * Calcula quantidades para qualquer tipo de obra
 * @param {string} tipo_obra - Código do tipo
 * @param {Object} specs - Especificações
 * @returns {Object} - Mapa de quantidades
 */
function calcularQuantidades(tipo_obra, specs) {
  const modulo = getMapaQuantidades(tipo_obra);
  return modulo.calcularQuantidades(specs);
}

/**
 * Lista todos os tipos de obra disponíveis
 * @returns {Array} - Lista de {codigo, nome, descricao}
 */
function listarTiposObra() {
  return Object.entries(TIPOS_OBRA).map(([codigo, info]) => ({
    codigo,
    nome: info.nome,
    descricao: info.descricao,
  }));
}

module.exports = {
  TIPOS_OBRA,
  detectarTipoObra,
  getMapaQuantidades,
  gerarOrcamento,
  calcularQuantidades,
  listarTiposObra,
};

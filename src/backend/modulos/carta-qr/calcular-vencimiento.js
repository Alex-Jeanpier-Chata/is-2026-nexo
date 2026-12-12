const MILISEGUNDOS_POR_MINUTO = 60 * 1000;

function calcularVencimiento(inicio, vigenciaMinutos) {
  return new Date(inicio + vigenciaMinutos * MILISEGUNDOS_POR_MINUTO).toISOString();
}

module.exports = calcularVencimiento;

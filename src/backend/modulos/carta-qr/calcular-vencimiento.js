const MILISEGUNDOS_POR_MINUTO = 60 * 1000;

function calcularVencimiento(inicio, vigenciaMinutos) {
  if (!Number.isInteger(vigenciaMinutos) || vigenciaMinutos <= 0) {
    throw new RangeError('La vigencia debe ser un entero positivo en minutos.');
  }

  return new Date(inicio + vigenciaMinutos * MILISEGUNDOS_POR_MINUTO).toISOString();
}

module.exports = calcularVencimiento;

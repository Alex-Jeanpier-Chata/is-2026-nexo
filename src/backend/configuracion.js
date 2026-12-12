function enteroPositivo(nombre, valor) {
  if (!/^\d+$/.test(valor ?? '') || !Number.isSafeInteger(Number(valor)) || Number(valor) < 1) {
    throw new Error(`${nombre} debe ser un entero positivo.`);
  }
  return Number(valor);
}

function leerConfiguracion(entorno = process.env) {
  const puerto = enteroPositivo('PORT', entorno.PORT ?? '3000');
  if (puerto > 65535) {
    throw new Error('PORT debe estar entre 1 y 65535.');
  }

  return Object.freeze({
    puerto,
    vigenciaMinutos: enteroPositivo(
      'PEDIDO_TEMPORAL_VIGENCIA_MINUTOS',
      entorno.PEDIDO_TEMPORAL_VIGENCIA_MINUTOS
    )
  });
}

module.exports = leerConfiguracion;

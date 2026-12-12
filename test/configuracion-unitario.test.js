const test = require('node:test');
const assert = require('node:assert/strict');
const leerConfiguracion = require('../src/backend/configuracion');

test('configuración: obtiene puerto y vigencia de variables independientes', () => {
  assert.deepEqual(leerConfiguracion({ PORT: '8080', PEDIDO_TEMPORAL_VIGENCIA_MINUTOS: '3' }), {
    puerto: 8080,
    vigenciaMinutos: 3
  });
});

test('configuración: puerto local por defecto y vigencia obligatoria', () => {
  assert.equal(leerConfiguracion({ PEDIDO_TEMPORAL_VIGENCIA_MINUTOS: '1' }).puerto, 3000);
  assert.throws(() => leerConfiguracion({}), /PEDIDO_TEMPORAL_VIGENCIA_MINUTOS/);
});

for (const valor of ['0', '-1', '1.5', '1min', '', 'Infinity']) {
  test(`configuración: rechaza vigencia ${JSON.stringify(valor)}`, () => {
    assert.throws(() => leerConfiguracion({ PEDIDO_TEMPORAL_VIGENCIA_MINUTOS: valor }), /entero positivo/);
  });
}

for (const valor of ['0', '65536', '80abc', '-1']) {
  test(`configuración: rechaza puerto ${JSON.stringify(valor)}`, () => {
    assert.throws(() => leerConfiguracion({ PORT: valor, PEDIDO_TEMPORAL_VIGENCIA_MINUTOS: '1' }), /PORT/);
  });
}

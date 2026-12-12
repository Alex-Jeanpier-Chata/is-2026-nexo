const test = require('node:test');
const assert = require('node:assert/strict');
const { cargarContrato } = require('../../scripts/contrato');
const verificarRespuesta = require('./verificar-respuesta.cjs');
let operacion;
test.before(async () => {
  operacion = (await cargarContrato()).paths['/api/v1/publico/carta/{codigoQr}/pedidos-temporales'].post;
});

function pedido() {
  return { referencia: 'R1', estado: 'PENDIENTE', venceEn: '2026-12-11T12:00:00.000Z',
    items: [{ productoId: '11111111-1111-4111-8111-111111111111', cantidad: 1 }] };
}

test('validador contractual: detecta la ausencia de referencia requerida', () => {
  const cuerpo = pedido();
  delete cuerpo.referencia;
  assert.throws(() => verificarRespuesta(operacion, 201, cuerpo, 'application/json'), /referencia/);
});

test('validador contractual: rechaza campos no declarados aunque additionalProperties esté omitido', () => {
  const cuerpo = pedido();
  cuerpo.constructor = 'campo-adicional';
  assert.throws(() => verificarRespuesta(operacion, 201, cuerpo, 'application/json'), /Propiedad no declarada/);
});

test('validador contractual: detecta cuerpos de error incompletos', () => {
  assert.throws(() => verificarRespuesta(operacion, 400, { codigo: 'PEDIDO_INVALIDO' }, 'application/json'), /mensaje/);
});

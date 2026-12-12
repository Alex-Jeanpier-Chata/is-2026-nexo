const test = require('node:test');
const assert = require('node:assert/strict');
const { cargarContrato } = require('../../scripts/contrato');
const crearApp = require('../../src/backend/servidor');
const Repositorio = require('../soporte/repositorio-memoria');
const verificarRespuesta = require('./verificar-respuesta.cjs');

const RUTA = '/api/v1/publico/carta/{codigoQr}/pedidos-temporales';
const PRODUCTO = '11111111-1111-4111-8111-111111111111';
let operacion;
test.before(async () => { operacion = (await cargarContrato()).paths[RUTA].post; });

async function solicitar(t, datos, repositorio = new Repositorio(), texto = false) {
  const app = crearApp({ repositorio, vigenciaMinutos: 1 });
  const servidor = app.listen(0, '127.0.0.1');
  await new Promise(resolve => servidor.once('listening', resolve));
  t.after(() => new Promise(resolve => servidor.close(resolve)));
  const respuesta = await fetch(`http://127.0.0.1:${servidor.address().port}${RUTA.replace('{codigoQr}', 'QR-CONTRATO')}`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: texto ? datos : JSON.stringify(datos)
  });
  return { estado: respuesta.status, tipo: respuesta.headers.get('content-type'), cuerpo: await respuesta.json() };
}

test('CU06 contrato 201: esquema, valores y propiedades declaradas', async t => {
  const datos = { items: [{ productoId: PRODUCTO, cantidad: 1 }] };
  const resultado = await solicitar(t, datos);
  assert.equal(resultado.estado, 201);
  verificarRespuesta(operacion, resultado.estado, resultado.cuerpo, resultado.tipo);
  assert.equal(resultado.cuerpo.estado, 'PENDIENTE');
  assert.deepEqual(resultado.cuerpo.items, datos.items);
});

test('CU06 contrato 201: no filtra propiedades adicionales del cliente', async t => {
  const datos = { items: [{ productoId: PRODUCTO, cantidad: 1, interno: 'no-publicar',
    opciones: [{ nombre: 'Tamaño', valor: 'Grande', interno: 'no-publicar' }] }] };
  const resultado = await solicitar(t, datos);
  assert.equal(resultado.estado, 201);
  verificarRespuesta(operacion, resultado.estado, resultado.cuerpo, resultado.tipo);
  assert.deepEqual(resultado.cuerpo.items, [{ productoId: PRODUCTO, cantidad: 1,
    opciones: [{ nombre: 'Tamaño', valor: 'Grande' }] }]);
});

for (const datos of [{}, { items: [] }, { items: [{ productoId: PRODUCTO, cantidad: 0 }] },
  { items: [{ productoId: 'invalido', cantidad: 1 }] }]) {
  test(`CU06 contrato 400: ${JSON.stringify(datos)}`, async t => {
    const resultado = await solicitar(t, datos);
    assert.equal(resultado.estado, 400);
    verificarRespuesta(operacion, resultado.estado, resultado.cuerpo, resultado.tipo);
  });
}

test('CU06 contrato 400: JSON mal formado', async t => {
  const resultado = await solicitar(t, '{', new Repositorio(), true);
  assert.equal(resultado.estado, 400);
  verificarRespuesta(operacion, resultado.estado, resultado.cuerpo, resultado.tipo);
});

test('CU06 contrato 500: escritura rechazada sin confirmar el pedido', async t => {
  const repositorio = { guardar: async () => { throw new Error('fallo de infraestructura'); } };
  const resultado = await solicitar(t, { items: [{ productoId: PRODUCTO, cantidad: 1 }] }, repositorio);
  assert.equal(resultado.estado, 500);
  verificarRespuesta(operacion, resultado.estado, resultado.cuerpo, resultado.tipo);
  assert.equal(resultado.cuerpo.codigo, 'ERROR_INTERNO');
  assert.equal(JSON.stringify(resultado.cuerpo).includes('infraestructura'), false);
});

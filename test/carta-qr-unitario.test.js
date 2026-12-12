const test = require('node:test');
const assert = require('node:assert/strict');
const Servicio = require('../src/backend/modulos/carta-qr/servicio');
const Repositorio = require('./soporte/repositorio-memoria');
const Controlador = require('../src/backend/modulos/carta-qr/controlador');

const PRODUCTO = '11111111-1111-4111-8111-111111111111';
const MESA = '22222222-2222-4222-8222-222222222222';
const pedidoValido = () => ({ items: [{ productoId: PRODUCTO, cantidad: 1 }] });

function crearServicio() {
  const guardados = [];
  const repositorio = { guardar: (pedido) => guardados.push(structuredClone(pedido)) };
  return { servicio: new Servicio(repositorio, 2), guardados };
}

for (const vigencia of [undefined, 0, -1, 1.5, '2', NaN, Infinity]) {
  test(`configuración: rechaza vigencia ${String(vigencia)}`, () => {
    assert.throws(() => new Servicio({}, vigencia), /debe configurarse en minutos/);
  });
}

for (const datos of [null, [], 'pedido', {}, { items: {} }, { items: [] }]) {
  test(`CU-06: rechaza estructura ${JSON.stringify(datos)}`, async () => {
    const { servicio, guardados } = crearServicio();
    await assert.rejects(servicio.crearPedidoTemporal('QR', datos), {
      codigo: 'PEDIDO_INVALIDO'
    });
    assert.equal(guardados.length, 0);
  });
}

for (const item of [null, [], 'item', {}, { productoId: 4, cantidad: 1 }]) {
  test(`CU-06: rechaza item ${JSON.stringify(item)}`, () => {
    const { servicio } = crearServicio();
    assert.throws(() => servicio.validarPedido({ items: [item] }), {
      codigo: 'PEDIDO_INVALIDO'
    });
  });
}

for (const campo of ['observacion', 'item.observacion']) {
  for (const valor of [null, 42, 'A'.repeat(501)]) {
    test(`CU-06: rechaza ${campo} de tipo ${typeof valor} y longitud ${valor?.length}`, () => {
      const { servicio } = crearServicio();
      const pedido = pedidoValido();
      if (campo === 'observacion') pedido.observacion = valor;
      else pedido.items[0].observacion = valor;
      assert.throws(() => servicio.validarPedido(pedido), { codigo: 'PEDIDO_INVALIDO' });
    });
  }
}

test('CU-06: acepta exactamente 500 puntos Unicode en ambas observaciones', () => {
  const { servicio } = crearServicio();
  const pedido = pedidoValido();
  pedido.observacion = '😀'.repeat(500);
  pedido.items[0].observacion = '😀'.repeat(500);
  assert.doesNotThrow(() => servicio.validarPedido(pedido));
});

for (const opcion of [null, [], 3, { nombre: null }, { valor: 2 }]) {
  test(`CU-06: rechaza opción ${JSON.stringify(opcion)}`, () => {
    const { servicio } = crearServicio();
    const pedido = pedidoValido();
    pedido.items[0].opciones = [opcion];
    assert.throws(() => servicio.validarPedido(pedido), { codigo: 'PEDIDO_INVALIDO' });
  });
}

test('CU-06: acepta las propiedades opcionales de opciones según OpenAPI', () => {
  const { servicio } = crearServicio();
  const pedido = pedidoValido();
  pedido.mesaId = null;
  pedido.items[0].opciones = [{}, { nombre: 'Tamaño' }, { valor: 'Grande' }];
  assert.doesNotThrow(() => servicio.validarPedido(pedido));
});

test('CU-06: conserva la entrada y separa respuesta, entrada y registro guardado', async () => {
  const { servicio, guardados } = crearServicio();
  const pedido = pedidoValido();
  pedido.mesaId = MESA;
  pedido.observacion = 'Sin sal';
  pedido.items[0].opciones = [{ nombre: 'Tamaño', valor: 'Grande' }];
  const original = structuredClone(pedido);
  const antes = Date.now();
  const respuesta = await servicio.crearPedidoTemporal('QR-PRUEBA', pedido);
  const despues = Date.now();

  assert.deepEqual(pedido, original);
  assert.match(respuesta.referencia, /^[0-9a-f-]{36}$/);
  assert.equal(respuesta.estado, 'PENDIENTE');
  assert.equal(respuesta.mesaId, MESA);
  assert.ok(Date.parse(respuesta.venceEn) >= antes + 120000);
  assert.ok(Date.parse(respuesta.venceEn) <= despues + 120000);
  assert.equal(guardados[0].codigoQr, 'QR-PRUEBA');
  assert.equal(guardados[0].observacion, 'Sin sal');
  assert.equal(Object.hasOwn(respuesta, 'codigoQr'), false);
  assert.equal(Object.hasOwn(respuesta, 'observacion'), false);
  respuesta.items[0].opciones[0].valor = 'Pequeño';
  pedido.items[0].cantidad = 99;
  assert.deepEqual(guardados[0].items, original.items);
});

test('repositorio: cada instancia aísla sus datos y una referencia ausente devuelve null', () => {
  const primero = new Repositorio();
  const segundo = new Repositorio();
  primero.guardar({ referencia: 'R1', items: [] });
  assert.equal(segundo.buscarPorReferencia('R1'), null);
  assert.equal(primero.buscarPorReferencia('ausente'), null);
});

test('repositorio: guardar y buscar entregan copias independientes', () => {
  const repositorio = new Repositorio();
  const pedido = { referencia: 'R1', items: [{ cantidad: 1 }] };
  const guardado = repositorio.guardar(pedido);
  pedido.items[0].cantidad = 2;
  guardado.items[0].cantidad = 3;
  const encontrado = repositorio.buscarPorReferencia('R1');
  assert.equal(encontrado.items[0].cantidad, 1);
  encontrado.items[0].cantidad = 4;
  assert.equal(repositorio.buscarPorReferencia('R1').items[0].cantidad, 1);
});

test('controlador: propaga errores inesperados sin convertirlos en un error de pedido', async () => {
  const fallo = new Error('Almacenamiento no disponible');
  const controlador = new Controlador({ crearPedidoTemporal: () => { throw fallo; } });
  let propagado;
  await controlador.crearPedidoTemporal({ params: { codigoQr: 'QR' }, body: pedidoValido() }, {
    status: () => assert.fail('No debe responder 400 ante un fallo de infraestructura')
  }, (error) => { propagado = error; });
  assert.equal(propagado, fallo);
});

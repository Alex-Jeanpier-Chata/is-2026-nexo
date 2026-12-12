const test = require('node:test');
const assert = require('node:assert/strict');
const RepositorioMysql = require('../src/backend/modulos/carta-qr/repositorio-mysql');

test('MySQL: guarda el pedido con parámetros y devuelve una copia', async () => {
  let llamada;
  const repositorio = new RepositorioMysql({ execute: async (...args) => { llamada = args; } });
  const pedido = { referencia: 'R1', items: [{ cantidad: 1 }] };
  const resultado = await repositorio.guardar(pedido);
  assert.match(llamada[0], /INSERT INTO pedidos_temporales/);
  assert.deepEqual(llamada[1], ['R1', JSON.stringify(pedido)]);
  resultado.items[0].cantidad = 9;
  assert.equal(pedido.items[0].cantidad, 1);
});

test('MySQL: otra instancia recupera el documento almacenado', async () => {
  const documento = { referencia: 'R1', items: [{ cantidad: 1 }] };
  const repositorio = new RepositorioMysql({ execute: async () => [[{ contenido: documento }]] });
  const resultado = await repositorio.buscarPorReferencia('R1');
  assert.deepEqual(resultado, documento);
  resultado.items[0].cantidad = 9;
  assert.equal(documento.items[0].cantidad, 1);
});

test('MySQL: una referencia ausente devuelve null', async () => {
  const repositorio = new RepositorioMysql({ execute: async () => [[]] });
  assert.equal(await repositorio.buscarPorReferencia('ausente'), null);
});

test('MySQL: un fallo de escritura se propaga con contexto', async () => {
  const causa = new Error('connection lost');
  const repositorio = new RepositorioMysql({ execute: async () => { throw causa; } });
  await assert.rejects(repositorio.guardar({ referencia: 'R1' }), (error) => {
    assert.equal(error.message, 'No se pudo guardar el pedido temporal.');
    assert.equal(error.cause, causa);
    return true;
  });
});

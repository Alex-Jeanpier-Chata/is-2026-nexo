const test = require('node:test');
const assert = require('node:assert/strict');
const Controlador = require('../src/backend/modulos/carta-qr/controlador');

test('controlador: responde 201 con el pedido temporal creado', async () => {
  const pedidoTemporal = { referencia: 'R1', estado: 'PENDIENTE' };
  const servicio = {
    crearPedidoTemporal: (codigoQr, datos) => {
      assert.equal(codigoQr, 'QR-PRUEBA');
      assert.deepEqual(datos, { items: [{ cantidad: 1 }] });
      return pedidoTemporal;
    }
  };
  const controlador = new Controlador(servicio);
  let estado;
  let cuerpo;
  const respuesta = {
    status(valor) {
      estado = valor;
      return this;
    },
    json(valor) {
      cuerpo = valor;
      return valor;
    }
  };

  const resultado = await controlador.crearPedidoTemporal({
    params: { codigoQr: 'QR-PRUEBA' },
    body: { items: [{ cantidad: 1 }] }
  }, respuesta, () => assert.fail('No debe propagar un error'));

  assert.equal(resultado, pedidoTemporal);
  assert.equal(estado, 201);
  assert.equal(cuerpo, pedidoTemporal);
});

test('controlador: convierte un pedido inválido en respuesta 400', async () => {
  const controlador = new Controlador({
    crearPedidoTemporal: () => {
      const error = new Error('El pedido temporal debe contener al menos un item.');
      error.codigo = 'PEDIDO_INVALIDO';
      throw error;
    }
  });
  let estado;
  let cuerpo;
  const respuesta = {
    status(valor) {
      estado = valor;
      return this;
    },
    json(valor) {
      cuerpo = valor;
      return this;
    }
  };

  const resultado = await controlador.crearPedidoTemporal(
    { params: { codigoQr: 'QR' }, body: {} },
    respuesta,
    () => assert.fail('El error de validación debe responderse, no propagarse')
  );

  assert.equal(resultado, respuesta);
  assert.equal(estado, 400);
  assert.deepEqual(cuerpo, {
    codigo: 'PEDIDO_INVALIDO',
    mensaje: 'El pedido temporal debe contener al menos un item.'
  });
});

test('controlador: propaga errores de infraestructura sin alterar su identidad', async () => {
  const errorInfraestructura = new Error('Almacenamiento no disponible');
  const controlador = new Controlador({
    crearPedidoTemporal: () => { throw errorInfraestructura; }
  });
  let propagado;

  const resultado = await controlador.crearPedidoTemporal(
    { params: { codigoQr: 'QR' }, body: {} },
    {},
    (error) => {
      propagado = error;
    }
  );

  assert.equal(resultado, undefined);
  assert.equal(propagado, errorInfraestructura);
});

test('controlador: conserva el contexto al invocar el manejador separado', async () => {
  const controlador = new Controlador({
    crearPedidoTemporal() {
      assert.equal(this, controlador.servicio);
      return { referencia: 'R2' };
    }
  });
  const manejador = controlador.crearPedidoTemporal;
  let cuerpo;
  const respuesta = {
    status() { return this; },
    json(valor) { cuerpo = valor; return valor; }
  };

  await manejador({ params: { codigoQr: 'QR' }, body: {} }, respuesta, (error) => {
    assert.ifError(error);
  });

  assert.deepEqual(cuerpo, { referencia: 'R2' });
});

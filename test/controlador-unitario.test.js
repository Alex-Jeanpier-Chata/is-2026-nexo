const test = require('node:test');
const assert = require('node:assert/strict');
const Controlador = require('../src/backend/modulos/carta-qr/controlador');

test('controlador: responde 201 con el pedido temporal creado', () => {
  const pedidoTemporal = { referencia: 'R1', estado: 'PENDIENTE' };
  const servicio = {
    crearPedidoTemporal: (codigoQr, datos) => {
      assert.equal(codigoQr, 'QR-PRUEBA');
      assert.deepEqual(datos, { items: [{ cantidad: 1 }] });
      return pedidoTemporal;
    }
  };
  const controlador = new Controlador(servicio);
  const respuesta = {
    status(estado) {
      assert.equal(estado, 201);
      return this;
    },
    json(cuerpo) {
      assert.equal(cuerpo, pedidoTemporal);
      return cuerpo;
    }
  };

  assert.equal(controlador.crearPedidoTemporal({
    params: { codigoQr: 'QR-PRUEBA' },
    body: { items: [{ cantidad: 1 }] }
  }, respuesta, () => assert.fail('No debe propagar un error')),
  pedidoTemporal);
});

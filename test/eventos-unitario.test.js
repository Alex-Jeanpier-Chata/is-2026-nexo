const test = require('node:test');
const assert = require('node:assert/strict');
const crearRegistrador = require('../src/backend/eventos');
const crearManejadorErrores = require('../src/backend/errores');

test('eventos: emite JSON por el flujo correcto sin valores ajenos al esquema', () => {
  const salida = [];
  const errores = [];
  const registrar = crearRegistrador({
    salida: { write: (texto) => salida.push(texto) },
    errores: { write: (texto) => errores.push(texto) }
  });
  registrar('servidor_iniciado', { puerto: 3000, clave: 'dato-no-publicable' });
  registrar('solicitud_fallida', { nivel: 'error', codigo: 'ERROR_INTERNO' });
  assert.equal(salida.length, 1);
  assert.equal(errores.length, 1);
  assert.equal(JSON.parse(salida[0]).puerto, 3000);
  assert.equal(JSON.parse(errores[0]).nivel, 'error');
  assert.equal(salida[0].includes('dato-no-publicable'), false);
  assert.ok(salida[0].endsWith('\n'));
});

test('errores: un fallo inesperado queda registrado y responde sin detalles internos', () => {
  const eventos = [];
  const manejar = crearManejadorErrores((...args) => eventos.push(args));
  let estado;
  let cuerpo;
  const res = {
    headersSent: false,
    status: (valor) => { estado = valor; return res; },
    json: (valor) => { cuerpo = valor; }
  };
  manejar(new Error('dato-no-publicable'), {}, res, () => assert.fail());
  assert.equal(estado, 500);
  assert.equal(cuerpo.codigo, 'ERROR_INTERNO');
  assert.equal(JSON.stringify(cuerpo).includes('dato-no-publicable'), false);
  assert.equal(eventos[0][0], 'solicitud_fallida');
});

test('errores: delega una respuesta ya iniciada sin escribirla de nuevo', () => {
  const error = new Error('fallo');
  let delegado;
  crearManejadorErrores(() => {})(error, {}, { headersSent: true }, (valor) => { delegado = valor; });
  assert.equal(delegado, error);
});

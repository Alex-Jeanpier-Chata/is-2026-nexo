const test = require('node:test');
const assert = require('node:assert/strict');
const calcularVencimiento = require('../src/backend/modulos/carta-qr/calcular-vencimiento');

test('vencimiento: suma un minuto a una fecha conocida', () => {
  const inicio = Date.parse('2026-12-11T12:00:00.000Z');
  assert.equal(calcularVencimiento(inicio, 1), '2026-12-11T12:01:00.000Z');
});

test('vencimiento: respeta otros minutos, fecha y cambio de día', () => {
  const inicio = Date.parse('2026-12-31T23:58:30.000Z');
  assert.equal(calcularVencimiento(inicio, 3), '2027-01-01T00:01:30.000Z');
});

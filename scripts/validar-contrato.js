const assert = require('node:assert/strict');
const { cargarContrato, listarOperaciones } = require('./contrato');

async function validar() {
  const documento = await cargarContrato();
  const operaciones = listarOperaciones(documento);
  const identificadores = new Set();
  for (const { ruta, operacion } of operaciones) {
    assert.ok(operacion.operationId, `operationId ausente: ${ruta}`);
    assert.ok(!identificadores.has(operacion.operationId), `operationId repetido: ${operacion.operationId}`);
    identificadores.add(operacion.operationId);
    const parametros = [...(documento.paths[ruta].parameters ?? []), ...(operacion.parameters ?? [])];
    for (const coincidencia of ruta.matchAll(/\{([^}]+)\}/g)) {
      assert.ok(parametros.some(p => p.in === 'path' && p.name === coincidencia[1] && p.required),
        `Parámetro de ruta sin declaración requerida: ${ruta}`);
    }
  }
  console.log(JSON.stringify({
    openapi: documento.openapi,
    version: documento.info.version,
    rutas: Object.keys(documento.paths).length,
    operaciones: operaciones.length,
    esquemas: Object.keys(documento.components.schemas).length,
    resultado: 'VALIDO'
  }, null, 2));
}

validar().catch(error => { console.error(error.message); process.exitCode = 1; });

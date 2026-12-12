const path = require('node:path');
const SwaggerParser = require('@apidevtools/swagger-parser');

const RUTA_CONTRATO = path.resolve(__dirname, '../docs/contratos/hela-openapi-v0.2.2.yaml');
const METODOS = new Set(['get', 'post', 'put', 'patch', 'delete', 'head', 'options', 'trace']);

function listarOperaciones(documento) {
  return Object.entries(documento.paths).flatMap(([ruta, elemento]) =>
    Object.entries(elemento).filter(([metodo]) => METODOS.has(metodo))
      .map(([metodo, operacion]) => ({ metodo, ruta, operacion }))
  );
}

async function cargarContrato() {
  return SwaggerParser.validate(RUTA_CONTRATO, { resolve: { http: false } });
}

module.exports = { RUTA_CONTRATO, listarOperaciones, cargarContrato };

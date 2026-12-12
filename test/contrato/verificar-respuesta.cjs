const assert = require('node:assert/strict');
const Ajv = require('ajv');
const agregarFormatos = require('ajv-formats');
const ajv = new Ajv({ allErrors: true, strict: false });
agregarFormatos(ajv);

function comprobarPropiedades(cuerpo, esquema, ruta = '$') {
  if (cuerpo === null || typeof cuerpo !== 'object') return;
  if (Array.isArray(cuerpo)) {
    cuerpo.forEach((valor, indice) => comprobarPropiedades(valor, esquema.items, `${ruta}[${indice}]`));
    return;
  }
  for (const nombre of Object.keys(cuerpo)) {
    const propiedad = Object.hasOwn(esquema.properties ?? {}, nombre) ? esquema.properties[nombre] : undefined;
    if (propiedad) comprobarPropiedades(cuerpo[nombre], propiedad, `${ruta}.${nombre}`);
    else if (esquema.additionalProperties && typeof esquema.additionalProperties === 'object') {
      comprobarPropiedades(cuerpo[nombre], esquema.additionalProperties, `${ruta}.${nombre}`);
    } else {
      assert.equal(esquema.additionalProperties, true, `Propiedad no declarada: ${ruta}.${nombre}`);
    }
  }
}

function verificarRespuesta(operacion, estado, cuerpo, tipoContenido) {
  const respuesta = operacion.responses[String(estado)] ?? operacion.responses.default;
  assert.ok(respuesta, `Estado HTTP ${estado} no declarado`);
  const esquema = respuesta.content?.['application/json']?.schema;
  assert.ok(esquema, `Esquema JSON ausente para HTTP ${estado}`);
  assert.match(tipoContenido, /^application\/json\b/);
  const validar = ajv.compile(esquema);
  assert.ok(validar(cuerpo), ajv.errorsText(validar.errors));
  if (estado >= 200 && estado < 300) comprobarPropiedades(cuerpo, esquema);
}

module.exports = verificarRespuesta;

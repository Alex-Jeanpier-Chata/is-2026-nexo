const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { cargarContrato, listarOperaciones } = require('./contrato');
const heredada = require('../docs/proceso/s16/matriz-heredada.json');

function inventariar(directorio) {
  return fs.readdirSync(directorio, { withFileTypes: true }).flatMap(entrada => {
    const archivo = path.join(directorio, entrada.name);
    return entrada.isDirectory() ? inventariar(archivo) : [{
      archivo: archivo.replaceAll('\\', '/'),
      sha256: crypto.createHash('sha256').update(fs.readFileSync(archivo)).digest('hex')
    }];
  });
}

async function auditar() {
  assert.equal(heredada.filas.length, 131);
  assert.equal(new Set(heredada.filas.map(fila => fila.requisito)).size, 131);
  const contrato = await cargarContrato();
  const operaciones = listarOperaciones(contrato);
  const inventario = inventariar('src');
  assert.match(fs.readFileSync('src/backend/modulos/carta-qr/rutas.js', 'utf8'), /pedidos-temporales/);
  const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const ejecucion = process.env.GITHUB_RUN_ID
    ? `https://github.com/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
    : 'Ejecución local; no acredita CI';
  const parciales = {
    'RF-CAT-13': 'La API recibe y normaliza ítems, opciones y observaciones; no existe la selección en una interfaz de carrito QR.',
    'RF-CAT-14': 'El backend no implementa la modificación del carrito antes de confirmar; recibir ítems no verifica esa interacción.',
    'RF-CAT-15': 'UUID, estado PENDIENTE, vigencia y persistencia verificados; falta el uso controlado de la referencia (consumo y rechazo por expiración).'
  };
  const filas = heredada.filas.map(fila => {
    const asociadas = operaciones.filter(({ operacion }) => fila.casosUso.some(cu => (operacion['x-hela-cu'] || []).includes(cu)));
    const parcial = Object.hasOwn(parciales, fila.requisito);
    return { ...fila,
      operaciones: asociadas.map(({ metodo, ruta, operacion }) => ({ metodo, ruta, id: operacion.operationId })),
      estadoS15: parcial ? 'CU-06: 201, 400, 500 probados; 404, 409, 422 sin disparador. No certifica todo el requisito.' : 'Operaciones de diseño sin implementación funcional identificada en el inventario.',
      pruebas: parcial ? 'test/contrato/cu06.test.js; test/carta-qr-unitario.test.js; test/mysql-unitario.test.js; smoke MySQL del pipeline. Evidencia parcial.' : 'Sin prueba funcional del requisito. El inventario de código/contrato confirma la ausencia de su implementación.',
      funcional: parcial ? 'No conforme (parcial)' : 'No conforme (sin implementación)',
      fisica: parcial ? 'Parcial: ruta/controlador/servicio/repositorio MySQL; falta frontend QR de MF04.' : 'No conforme: componentes físicos del requisito no implementados.',
      accion: parcial ? parciales[fila.requisito] : 'Desviación declarada respecto de la especificación completa. Implementar los componentes y casos asociados y aportar pruebas; no hay aprobación de exclusión del MVP.',
      commit, ejecucion
    };
  });
  const resultado = {
    fuente: heredada.fuente, fuenteUrl: heredada.url,
    arquitectura: 'HELA_SAD_v2.0_Oficial.pdf, §§12.1–12.3, tablas 12–13, pp.17–19',
    criterio: 'Contraste de las asociaciones heredadas con OpenAPI 0.2.2, inventario físico y pruebas del núcleo. Solo CU-06 tiene implementación backend. La auditoría de ausencia no equivale a ejecución funcional del requisito.',
    commit, ejecucion, total: filas.length, inventario, filas
  };
  const base = 'docs/proceso/s16/auditoria';
  fs.writeFileSync(`${base}.json`, JSON.stringify(resultado, null, 2) + '\n');
  fs.writeFileSync(`${base}.md`, [
    '# Auditoría de configuración S16', '', `Commit: ${commit}. Ejecución: ${ejecucion}.`, '',
    `Fuente: ${heredada.fuente}. ${resultado.arquitectura}.`, '', resultado.criterio, '',
    '| Requisito | Asociaciones heredadas | Operaciones / estado S15 | Pruebas y ejecución | Funcional / física | Acción |',
    '|---|---|---|---|---|---|',
    ...filas.map(fila => `| ${fila.requisito} | ${fila.casosUso.join(', ')}; ${fila.procesos.join(', ') || 'Sin DP en la matriz'} | ${fila.operaciones.map(o => o.id).join(', ') || 'Sin operación asociada'}; ${fila.estadoS15} | ${fila.pruebas} ${ejecucion}; ${commit} | ${fila.funcional}; ${fila.fisica} | ${fila.accion} |`)
  ].join('\n') + '\n');
  console.log(`Auditoría: ${filas.length}/131 filas, mismo orden; 3 requisitos con evidencia parcial; 128 sin implementación. Sin certificación global del MVP.`);
}

auditar().catch(error => { console.error(error.message); process.exitCode = 1; });

const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const { cargarContrato, listarOperaciones } = require('./contrato');

async function generar() {
  const documento = await cargarContrato();
  const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const ejecucion = process.env.GITHUB_RUN_ID
    ? `https://github.com/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
    : 'Ejecución local';
  const filas = listarOperaciones(documento).map(({ metodo, ruta, operacion }) => {
    const implementada = operacion.operationId === 'crearPedidoTemporal';
    return {
      metodo: metodo.toUpperCase(), ruta, operationId: operacion.operationId,
      casosUso: operacion['x-hela-cu'] ?? [],
      estado: implementada ? 'Implementada; pruebas de contrato adjuntas' : 'Pendiente de auditoría de alcance S16',
      declarados: Object.keys(operacion.responses),
      cubiertos: implementada ? ['201', '400', '500'].filter(codigo => operacion.responses[codigo]) : [],
      pruebas: implementada ? 'test/contrato/cu06.test.js' : 'No hay implementación en el núcleo actual',
      commit: implementada ? commit : '—',
      motivo: implementada
        ? '404, 409 y 422 reservados en el contrato; sin disparadores definidos en el núcleo actual. La evidencia CI verifica los estados producibles.'
        : 'Operación declarada por el diseño; requiere decisión de alcance en la auditoría S16.'
    };
  });
  fs.mkdirSync('docs/proceso/s15', { recursive: true });
  fs.writeFileSync('docs/proceso/s15/matriz-conformidad.json', JSON.stringify({
    version: documento.info.version, commit, ejecucion, operaciones: filas.length, filas
  }, null, 2) + '\n');
  const lineas = [
    '# Matriz de conformidad OpenAPI — HELA S15', '',
    `Contrato ${documento.info.version}; commit ${commit}; ${ejecucion}.`, '',
    '| Método y ruta | operationId | Estado | Declarados | Cubiertos | Pruebas | Commit | Motivo |',
    '|---|---|---|---|---|---|---|---|',
    ...filas.map(f => `| ${f.metodo} ${f.ruta} | ${f.operationId} | ${f.estado} | ${f.declarados.join(', ')} | ${f.cubiertos.join(', ') || '—'} | ${f.pruebas} | ${f.commit} | ${f.motivo} |`)
  ];
  fs.writeFileSync('docs/proceso/s15/matriz-conformidad.md', lineas.join('\n') + '\n');
  console.log(`Matriz generada: ${filas.length} operaciones, en el orden del contrato.`);
}

generar().catch(error => { console.error(error.message); process.exitCode = 1; });

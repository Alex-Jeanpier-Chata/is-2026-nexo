const fs = require('node:fs');
const assert = require('node:assert/strict');
const base = 'docs/proceso/s16';
const leer = archivo => JSON.parse(fs.readFileSync(`${base}/${archivo}`, 'utf8'));
const inicial = leer('evidencias/base/despliegue.json');
const marca = leer('evidencias/ensayo/despliegue.json');
const reversion = leer('evidencias/reversion/despliegue.json');
const segundos = (inicio, fin) => (Date.parse(fin) - Date.parse(inicio)) / 1000;
const entregas = [inicial, marca, reversion];
entregas.forEach(entrega => assert.equal(entrega.resultado, 'success'));
const duraciones = ['base', 'marca', 'reversion'].map(nombre => {
  const { jobs } = leer(`evidencias/jobs-${nombre}.json`);
  assert.equal(jobs.length, 3);
  jobs.forEach(job => assert.equal(job.conclusion, 'success'));
  return segundos(jobs.map(job => job.started_at).sort()[0], jobs.map(job => job.completed_at).sort().at(-1));
});
const ventana = { inicio: inicial.commitFecha, fin: reversion.smokeVerde,
  segundos: segundos(inicial.commitFecha, reversion.smokeVerde), zona: 'Instantes ISO 8601; equivalencia UTC explícita en README' };
const resultado = {
  destino: 'Entorno efímero de verificación de GitHub Actions', ventana,
  criterio: 'Solo la entrega base es normal. Las otras dos son preparación y reversión del ensayo, excluidas de frecuencia normal, tasa de fallos y restauración. Los PR no son despliegues.',
  frecuenciaDespliegue: { valor: '1 despliegue normal en la ventana', muestra: 1, segundosVentana: ventana.segundos, ejecucion: inicial.ejecucion },
  leadTime: { segundos: segundos(inicial.commitFecha, inicial.smokeVerde), muestra: 1, desde: inicial.commitFecha, hasta: inicial.smokeVerde, commit: inicial.commit, ejecucion: inicial.ejecucion },
  tasaFallos: { valor: '0 de 1 despliegue normal con fallo observado en smoke', muestra: 1, fallos: 0,
    limite: 'Observación del runner; sin vigilancia de un servicio permanente.' },
  restauracion: { valor: 'No calculable', muestra: 0,
    motivo: 'No hubo incidentes reales observados; el ensayo de reversión no es un incidente.',
    accion: 'Ante un incidente registrar detección y smoke verde de recuperación; no estimar ni usar cero segundos.' },
  integracion: { valor: '3 fusiones a develop dentro de la ventana', prs: [69, 70, 71], muestra: 3,
    criterio: 'Indicador de integración separado; no se rotula como frecuencia de despliegue.' },
  ensayo: { inicio: reversion.inicio, smokeVerde: reversion.smokeVerde,
    segundosDespliegue: segundos(reversion.inicio, reversion.smokeVerde),
    imagenAnterior: marca.imagen, imagenResultante: reversion.imagen,
    commit: reversion.commit, ejecucion: reversion.ejecucion,
    datos: 'Sin modificación de esquema; MySQL efímero por ejecución, sin restauración de una base productiva.' },
  ciTronco: { ejecuciones: 3, verdes: 3, rojas: 0, duracionesSegundos: duraciones,
    medianaSegundos: [...duraciones].sort((a, b) => a - b)[1], muestra: 3 },
  fuentes: entregas.map(entrega => ({ ejecucion: entrega.ejecucion, commit: entrega.commit, smokeVerde: entrega.smokeVerde }))
};
fs.writeFileSync(`${base}/metricas.json`, JSON.stringify(resultado, null, 2) + '\n');
console.log(JSON.stringify(resultado, null, 2));

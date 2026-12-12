const fs = require('node:fs');
const path = require('node:path');
const acorn = require('acorn');
const { execFileSync } = require('node:child_process');

function archivos(directorio) {
  return fs.readdirSync(directorio, { withFileTypes: true }).flatMap(entrada => {
    const ruta = path.join(directorio, entrada.name);
    return entrada.isDirectory() ? archivos(ruta) : ruta.endsWith('.js') ? [ruta] : [];
  });
}

function hijos(nodo) {
  return Object.values(nodo).flatMap(valor => Array.isArray(valor) ? valor : [valor])
    .filter(valor => valor && typeof valor.type === 'string');
}

function esFuncion(nodo) {
  return ['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression'].includes(nodo.type);
}

function medir(funcion) {
  let complejidad = 1;
  let anidamiento = 0;
  function visitar(nodo, profundidad) {
    if (nodo !== funcion && esFuncion(nodo)) return;
    const control = /^(IfStatement|ForStatement|ForInStatement|ForOfStatement|WhileStatement|DoWhileStatement|SwitchStatement|CatchClause)$/.test(nodo.type);
    const decision = control && nodo.type !== 'SwitchStatement';
    if (decision || nodo.type === 'ConditionalExpression' || nodo.type === 'LogicalExpression'
      || (nodo.type === 'SwitchCase' && nodo.test)) complejidad++;
    const nivel = profundidad + Number(control);
    anidamiento = Math.max(anidamiento, nivel);
    hijos(nodo).forEach(hijo => visitar(hijo, nivel));
  }
  visitar(funcion, 0);
  return {
    lineas: funcion.loc.end.line - funcion.loc.start.line + 1,
    parametros: funcion.params.length, complejidad, anidamiento
  };
}

const funciones = [];
const inventario = archivos('src/backend').sort();
for (const archivo of inventario) {
  const arbol = acorn.parse(fs.readFileSync(archivo, 'utf8'), { ecmaVersion: 2024, locations: true });
  function recorrer(nodo, padre) {
    if (esFuncion(nodo)) funciones.push({
      archivo: archivo.replaceAll('\\', '/'), linea: nodo.loc.start.line,
      nombre: nodo.id?.name || padre?.key?.name || padre?.id?.name || '(callback)',
      ...medir(nodo)
    });
    hijos(nodo).forEach(hijo => recorrer(hijo, nodo));
  }
  recorrer(arbol);
}
const umbrales = { lineas: 30, parametros: 3, complejidad: 10, anidamiento: 3 };
const hallazgos = funciones.flatMap(funcion => Object.entries(umbrales)
  .filter(([medida, limite]) => funcion[medida] > limite)
  .map(([medida, limite]) => ({ ...funcion, medida, limite,
    motivo: funcion.archivo === 'src/backend/errores.js' && medida === 'parametros'
      ? 'Express identifica middleware de errores por sus cuatro parámetros; requisito técnico, conservar la firma.'
      : 'Revisar responsabilidad y simplificar o someter una excepción a revisión del equipo.' })));
const resultado = {
  herramienta: `Acorn ${require('acorn/package.json').version}; scripts/calidad.js`,
  commit: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  criterio: 'Líneas físicas inclusivas; parámetros de firma; v(G)=1+if/bucles/catch/case no default/ternarios/operadores lógicos; profundidad de estructuras de control. Cuerpos de funciones anidadas se miden por separado.',
  alcance: 'Todos los archivos JavaScript de src/backend. No evalúa intención de nombres ni sustituye revisión humana.',
  umbrales, archivos: inventario.length, funciones, hallazgos
};
fs.mkdirSync('evidencias-ci', { recursive: true });
fs.writeFileSync('evidencias-ci/calidad.json', JSON.stringify(resultado, null, 2) + '\n');
console.log(`${inventario.length} archivos; ${funciones.length} funciones; ${hallazgos.length} hallazgos cuantitativos.`);
for (const hallazgo of hallazgos) console.log(`${hallazgo.archivo}:${hallazgo.linea} ${hallazgo.medida}=${hallazgo[hallazgo.medida]} (objetivo ${hallazgo.limite}). ${hallazgo.motivo}`);

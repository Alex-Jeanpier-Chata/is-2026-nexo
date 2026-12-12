const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

function comprobar(directorio) {
  for (const entrada of fs.readdirSync(directorio, { withFileTypes: true })) {
    const archivo = path.join(directorio, entrada.name);
    if (entrada.isDirectory()) comprobar(archivo);
    else if (/\.(js|cjs)$/.test(entrada.name)) execFileSync(process.execPath, ['--check', archivo]);
  }
}

for (const directorio of ['src', 'scripts', 'test']) comprobar(directorio);
console.log('Sintaxis JavaScript válida en src, scripts y test.');

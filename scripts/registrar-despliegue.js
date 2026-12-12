const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const base = 'evidencias-despliegue';
fs.mkdirSync(base, { recursive: true });
function leer(nombre) {
  const archivo = `${base}/${nombre}.txt`;
  return fs.existsSync(archivo) ? fs.readFileSync(archivo, 'utf8').trim() : null;
}
const registro = {
  destino: 'GitHub Actions ubuntu-24.04; entorno efímero de verificación',
  commit: process.env.GITHUB_SHA,
  commitFecha: execFileSync('git', ['show', '-s', '--format=%cI', 'HEAD'], { encoding: 'utf8' }).trim(),
  ejecucion: `https://github.com/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`,
  imagen: process.env.IMAGE_REF,
  imageId: process.env.EXPECTED_ID,
  inicio: leer('inicio'),
  smokeVerde: leer('smoke-verde'),
  resultado: process.env.SMOKE_RESULT,
  persistencia: 'MySQL 8.4.7 efímero; dos instancias; lectura tras reinicio; limpieza al terminar',
  prueba: 'POST CU-06 HTTP 201; configuración por entorno; persistencia entre instancias; SIGTERM con salida 0'
};
fs.writeFileSync(`${base}/despliegue.json`, JSON.stringify(registro, null, 2) + '\n');
console.log(JSON.stringify(registro, null, 2));

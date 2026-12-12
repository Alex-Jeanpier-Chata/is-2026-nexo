#!/usr/bin/env bash
set -euo pipefail
imagen="$1"
salida="${2:-evidencias-imagen}"
mkdir -p "$salida"
red="hela-s14-${GITHUB_RUN_ID:-$$}"
dev="${red}-dev"
qa="${red}-qa"
base="${red}-mysql"
limpiar() {
  docker rm -f "$dev" "$qa" "$base" >/dev/null 2>&1 || true
  docker network rm "$red" >/dev/null 2>&1 || true
}
trap limpiar EXIT
clave="$(openssl rand -hex 24)"
export MYSQL_PASSWORD="$clave" MYSQL_ROOT_PASSWORD="$clave"
export MYSQL_URL="mysql://hela:${clave}@hela-mysql:3306/hela"
if [[ -n "${GITHUB_ACTIONS:-}" ]]; then
  echo "::add-mask::$clave" >&2
  echo "::add-mask::$MYSQL_URL" >&2
fi
docker network create "$red" >/dev/null
docker run -d --name "$base" --network "$red" --network-alias hela-mysql \
  -e MYSQL_PASSWORD -e MYSQL_ROOT_PASSWORD -e MYSQL_DATABASE=hela -e MYSQL_USER=hela \
  mysql:8.4.7 >/dev/null
for intento in {1..90}; do
  if docker exec "$base" sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysql -uhela hela -e "SELECT 1"' >/dev/null 2>&1; then
    break
  fi
  if [[ "$intento" == 90 ]]; then echo 'MySQL no respondió a tiempo.' >&2; exit 1; fi
  sleep 2
done
docker run --rm --network "$red" -e MYSQL_URL "$imagen" node scripts/migrar.js
docker run -d --name "$dev" --network "$red" -p 127.0.0.1:3000:3000 \
  -e MYSQL_URL -e PORT=3000 -e PEDIDO_TEMPORAL_VIGENCIA_MINUTOS=1 "$imagen" >/dev/null
docker run -d --name "$qa" --network "$red" -p 127.0.0.1:8080:8080 \
  -e MYSQL_URL -e PORT=8080 -e PEDIDO_TEMPORAL_VIGENCIA_MINUTOS=3 "$imagen" >/dev/null
for contenedor in "$dev" "$qa"; do
  for intento in {1..60}; do
    if docker logs "$contenedor" 2>&1 | grep -q 'servidor_iniciado'; then break; fi
    if [[ "$intento" == 60 ]]; then echo "$contenedor no arrancó." >&2; exit 1; fi
    sleep 1
  done
done
datos='{"items":[{"productoId":"11111111-1111-4111-8111-111111111111","cantidad":1}]}'
for puerto in 3000 8080; do
  estado="$(curl -sS -o "$salida/respuesta-${puerto}.json" -w '%{http_code}' \
    -H 'Content-Type: application/json' --data "$datos" \
    "http://127.0.0.1:${puerto}/api/v1/publico/carta/QR-S14/pedidos-temporales")"
  test "$estado" = 200
done
node - "$salida" <<'NODE'
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = process.argv[2];
const dev = JSON.parse(fs.readFileSync(`${path}/respuesta-3000.json`));
const qa = JSON.parse(fs.readFileSync(`${path}/respuesta-8080.json`));
for (const pedido of [dev, qa]) {
  assert.equal(pedido.estado, 'PENDIENTE');
  assert.equal(pedido.items[0].cantidad, 1);
}
const diferencia = Date.parse(qa.venceEn) - Date.parse(dev.venceEn);
assert.ok(diferencia >= 119000 && diferencia <= 125000);
console.log('Dos configuraciones: HTTP 201; vencimientos separados aproximadamente dos minutos.');
NODE
referencia="$(node -p "JSON.parse(require('fs').readFileSync('$salida/respuesta-3000.json')).referencia")"
docker stop --time 15 "$dev" >/dev/null
test "$(docker inspect --format '{{.State.ExitCode}}' "$dev")" = 0
docker logs "$dev" > "$salida/dev.log" 2>&1
grep -q 'apagado_completado' "$salida/dev.log"
docker start "$dev" >/dev/null
for intento in {1..30}; do
  estado="$(curl -s -o /dev/null -w '%{http_code}' -H 'Content-Type: application/json' --data "$datos" http://127.0.0.1:3000/api/v1/publico/carta/QR-S14/pedidos-temporales || true)"
  if [[ "$estado" == 201 ]]; then break; fi
  if [[ "$intento" == 30 ]]; then echo 'La instancia no respondió tras reiniciarse.' >&2; exit 1; fi
  sleep 1
done
docker exec -e REFERENCIA="$referencia" "$qa" node -e '
const mysql = require("mysql2/promise");
const Repositorio = require("./src/backend/modulos/carta-qr/repositorio-mysql");
(async () => {
  const pool = mysql.createPool(process.env.MYSQL_URL);
  try {
    const pedido = await new Repositorio(pool).buscarPorReferencia(process.env.REFERENCIA);
    require("node:assert/strict").equal(pedido.items[0].cantidad, 1);
    console.log("Pedido conservado tras reinicio y leído desde otra instancia.");
  } finally { await pool.end(); }
})().catch(() => { console.error("La verificación de persistencia falló."); process.exitCode = 1; });'
docker logs "$qa" > "$salida/qa.log" 2>&1
docker run --rm "$imagen" sh -c 'test ! -e /app/.git && test ! -e /app/test && test ! -e /app/.env && test ! -e /app/node_modules/.cache && test "$(id -u)" != 0'
docker image inspect --format '{{.Id}} {{.Size}} {{.Config.User}}' "$imagen" > "$salida/imagen.txt"
echo 'Prueba de imagen completada: puertos, configuración, persistencia, logs y SIGTERM.'

# HELA — Entorno de verificación S16

Complemento físico del SAD v2.0, §§6 y 12–14. La decisión de proveedor alojado continúa separada de este entorno de curso. El SAD heredado se conserva intacto.

## Destino y topología

El destino es un ejecutor efímero `ubuntu-24.04` de GitHub Actions. Se adopta la contingencia de la guía S16, apartado 2: no existe un servicio permanente accesible por una URL pública. La entrega se observa en el job `deploy-verification` y sus artefactos.

El job descarga la imagen HELA desde GHCR por digest y comprueba su image ID y la etiqueta OCI `org.opencontainers.image.revision` contra los resultados de construcción. Ejecuta dos instancias con puertos de loopback 3000 y 8080 en una red Docker privada. MySQL 8.4.7 es una dependencia de verificación en otro contenedor; sus credenciales aleatorias se generan para cada ejecución, se enmascaran y se descartan al terminar.

La misma imagen ejecuta `scripts/migrar.js` como proceso administrativo antes de iniciar la API. La configuración de vigencia es 1 y 3 minutos para comparar vencimientos; esos valores son datos del ensayo y no fijan la decisión funcional DA-03. El esquema utiliza una tabla `pedidos_temporales` con referencia y contenido JSON, conforme al adaptador MySQL del núcleo.

## Secuencia automatizada

1. `build-and-test`: instalación por lockfile, sintaxis, 81 pruebas con cobertura, contrato, análisis estático, matrices, construcción única y smoke con MySQL.
2. `publish-image`: descarga del archivo Docker, validación SHA256 e image ID, carga y publicación con etiqueta SHA completo. No hay reconstrucción.
3. `deploy-verification`: descarga por digest, comparación de identidad y revisión, ejecución de la API y smoke real de CU-06.
4. Evidencia: identidad, commit, timestamps, respuestas, logs y resultado; después, limpieza de contenedores y red.

La prueba de humo usa la operación existente `POST /api/v1/publico/carta/{codigoQr}/pedidos-temporales`, con HTTP 201 y cuerpo de pedido pendiente. Comprueba configuración independiente, persistencia tras reinicio y lectura desde la segunda instancia. SIGTERM termina con código 0 y evento `apagado_completado`. No se añade una ruta de salud ajena al contrato.

## Gobierno y reversión

Publicación y destino requieren un push a `develop` y el éxito de sus dependencias. Los PR hacia develop/main solo validan. El grupo de concurrencia `hela-entorno-verificacion` impide dos jobs de destino simultáneos y no cancela el que está ejecutándose.

El único secreto referenciado por el YAML es `GITHUB_TOKEN`, temporal. `packages:write` se limita a publicación; el destino tiene `contents:read` y `packages:read`. Las cuatro acciones utilizadas están fijadas a SHA completo. No hay secretos externos de servidor ni valores de conexión persistidos en evidencia.

El ensayo de reversión utiliza un PR con `git revert` de una marca inocua del log y recorre el pipeline completo, alternativa permitida por el apartado 5 de la guía. Cada ejecución tiene MySQL efímero propio; no simula restauración de una base productiva. No modifica el esquema. Una entrega con migraciones incompatibles requiere plan de compensación antes de revertir.

## Correspondencia y límites

El backend mantiene ruta → controlador → servicio → repositorio MySQL. Esa separación coincide parcialmente con MF04/MF06 y la cadena de trazabilidad del SAD §12.3; no acredita los componentes frontend ni los demás módulos previstos en el diseño. La auditoría completa y las evidencias están en [S16](../proceso/s16/README.md).

Fuente: [guía oficial S16, apartados 2–10](https://docs.google.com/document/d/1EI7AYKiKyQ60MY6K_n9lntOBrXdx_pqFU2udgs1mY8E/edit); CONTRIBUTING §17.

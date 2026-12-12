# HELA v1.0 — Producto 2

## Capacidades

La API crea pedidos temporales de carta QR, normaliza ítems y opciones, genera una referencia UUID y registra estado PENDIENTE y vencimiento configurable. Persiste en MySQL y devuelve respuestas HTTP contrastadas con OpenAPI 0.2.2 para 201, 400 y 500.

La entrega automatizada construye una imagen, la prueba, la publica con el commit y ejecuta exactamente ese artefacto por digest en el entorno de verificación. Incluye trazabilidad, registros JSON, apagado ordenado, separación de PR y ensayo de reversión por pipeline. La suite reúne 81 pruebas; el reporte conserva cobertura por archivo, análisis estático y la auditoría de 131 requisitos heredados.

## Alcance conocido

El producto construido es el núcleo backend de CU-06. La selección y modificación visual del carrito, el consumo controlado de referencias y los demás módulos de la especificación no están implementados. La matriz distingue evidencia parcial de conformidad completa; la etiqueta no certifica la realización de todo el sistema. Los estados 404, 409 y 422 de CU-06 permanecen declarados sin disparadores implementados.

El destino es efímero y no ofrece una URL pública permanente. El smoke verifica persistencia entre procesos del mismo ensayo, no continuidad de datos entre ejecuciones. La cobertura V8 de arranque y apagado es inferior a la del núcleo; sus porcentajes se informan sin sustituirlos por el promedio. El ajuste administrativo del check obligatorio de develop permanece en #64 y main conserva su revisión requerida.

## Plataforma

Node.js 24.11.1, Express 5.2.1 o versión compatible fijada en package-lock, mysql2 3.26.6 y MySQL 8.4.7. Imagen base `node:24.11.1-bookworm-slim`, usuario `node`. Configuración externa: `PORT`, `PEDIDO_TEMPORAL_VIGENCIA_MINUTOS` y `MYSQL_URL`; no se incorporan valores sensibles al repositorio.

La etiqueta `producto-2` identifica el corte de entrega verificado. Las ejecuciones y digests concretos están en el [informe S16](README.md) y los artefactos de Actions.

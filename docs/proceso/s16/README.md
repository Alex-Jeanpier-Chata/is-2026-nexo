# HELA — Entrega, auditoría y calidad S16

Equipo Nexo · Ingeniería de Software I · UNJBG · 11 de diciembre de 2026 (America/Lima)

Integrantes: Helber Junior Lope Apomayta, Alex Jeanpier Chata Chino, Elvis Ronald Arocutipa Quispe y Oscar Fabian Choque Palza.

## Resultado

El pipeline construye y prueba una sola imagen, la publica en GHCR con el SHA completo del commit integrado y ejecuta ese mismo artefacto por digest en el entorno de verificación. Los PR validan sin publicar ni desplegar. La reversión retira un cambio inocuo mediante `git revert` y recorre el mismo pipeline. La política se incorporó en el [PR #68](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo/pull/68), la implementación en el [#69](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo/pull/69), el ensayo en [#70](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo/pull/70) y su reversión en [#71](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo/pull/71).

El destino es un ejecutor efímero ubuntu-24.04 de GitHub Actions, contingencia del apartado 2 de la guía S16. El [complemento del SAD](../../arquitectura/HELA_Entorno_Verificacion_S16.md) declara su topología, datos y limpieza. No representa una liberación a clientes ni un servicio alojado permanente.

## Identidad y ejecución

| Etapa | Evidencia |
|---|---|
| Entrega base | [48928731364](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo/actions/runs/48928731364), commit `f23d754d239992729aa723f4224f2f2b935b983a` |
| Cambio inocuo | [48929057226](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo/actions/runs/48929057226), commit `86fbaf3aa4e6767215804bd49916c3cb180bac3f`; log con `ENSAYO_REVERSION` |
| Reversión | [48929365388](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo/actions/runs/48929365388), commit `3cf41c63cdb433309563414fd64a0713abdbf2cd`; log restaurado |
| PR sin entrega | [48928591880](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo/actions/runs/48928591880): build-and-test verde; publish-image y deploy-verification omitidos |
| Sensibilidad del smoke | [PR #72](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo/pull/72), [48929236337](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo/actions/runs/48929236337): aserción deliberada HTTP 200 rechazada; PR cerrado sin integrar |

La referencia de imagen es `ghcr.io/alex-jeanpier-chata/is-2026-nexo/hela-api:<SHA completo>`. Digests de las tres ejecuciones:

| Ejecución | Digest SHA256 | Image ID SHA256 |
|---|---|---|
| Base | `f5fcacc5260b7f819978a972cc2a779cc39b131e36b30ae5eef6c2bdcaed9872` | `b422453a951ffbbdfa88c8381aaf34333a9d6b2bd532cfb037de25d4e22b7c33` |
| Marca del ensayo | `2f774da9ef0e581792d0e5accd1b4cf4576044c858c6dad252a50831410293d4` | `870f353e8611f31d49488019de1f1ed288f18881c2ff89d3792787b4ec67bafb` |
| Reversión | `0ae9045b2657af655fa212ab570547c1430c7e059cd0325237d47f98adf687df` | `acb71ae69ae83746db3fe1c0f918c197d50758118c34b648c6863ef35fc0b3e0` |

Los registros completos están en [evidencias](evidencias/). La construcción prueba HTTP 201 en dos puertos, configuración de vigencia, persistencia tras reinicio y lectura desde otra instancia, registros JSON, usuario no privilegiado y SIGTERM con salida 0. La publicación descarga el archivo Docker, comprueba su SHA256 e image ID y lo carga sin reconstruir. El destino hace pull por digest y verifica la etiqueta OCI de revisión y el mismo image ID antes de repetir el smoke.

Las dependencias `needs` establecen construcción/pruebas → publicación → destino. Además, los dos últimos jobs exigen `push` a `refs/heads/develop`. Bash con `pipefail` propaga fallos; el ensayo negativo confirma que una aserción incorrecta interrumpe el paso. El grupo `hela-entorno-verificacion`, `cancel-in-progress:false`, serializa los destinos.

## Seguridad y política

Permisos globales vacíos. build-and-test recibe contents:read; publish-image, packages:write; destino, contents:read y packages:read. `GITHUB_TOKEN` es el único secreto referenciado en el YAML, temporal por job. No existen secretos externos de servidor. Las credenciales aleatorias de MySQL se generan, se enmascaran por stderr y se descartan; no forman parte de los artefactos.

checkout, setup-node, upload-artifact y download-artifact están fijadas a SHA completo. La imagen probada se conserva siete días como archivo Docker para el traspaso entre jobs; los reportes, treinta días. Las evidencias textuales de este corte se versionan sin guardar archivos de imagen ni valores sensibles.

CONTRIBUTING §17 define la entrega y la reversión. La administración del check obligatorio de develop permanece en [#64](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo/issues/64); se comprueba manualmente el verde antes de integrar. El [PR #58 hacia main](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo/pull/58) conserva su revisión requerida. Los comentarios registran verificaciones observadas; no sustituyen una aprobación independiente.

## Ensayo de reversión

El commit `be341fc1eabf9a64ad6358af196f41be30bea9e9` añadió `codigo: ENSAYO_REVERSION` al evento de arranque. El commit `93deb3b` ejecutó su `git revert`; el PR #71 lo integró en el tronco. El diff neto de `src`, el workflow y el smoke entre la entrega base y la reversión está vacío.

Inicio del despliegue de reversión: **2026-12-12 04:13:50 UTC**. Smoke verde: **04:14:25 UTC**. Intervalo: **35 segundos**. En Lima corresponde al 11 de diciembre, 23:13:50–23:14:25. Es el tiempo de la fase de destino, no un tiempo de restauración de un incidente real.

Quedó verificada la imagen del commit `3cf41c63cdb433309563414fd64a0713abdbf2cd`, digest `sha256:0ae9045b2657af655fa212ab570547c1430c7e059cd0325237d47f98adf687df`. Se utilizó la alternativa oficial de commit que deshace el cambio y recorre el pipeline completo; por ello su SHA y digest son nuevos. No hubo cambios de esquema ni restauración de datos productivos. Cada ejecución utiliza su propio MySQL efímero y elimina los recursos al terminar.

## Calidad del código construido

Medición del commit de reversión `3cf41c63cdb433309563414fd64a0713abdbf2cd`, ejecución 48929365388. Node.js 24.11.1 y node:test: **81/81, cero fallos y omisiones, 1045,068443 ms con cobertura**. Las once pruebas contractuales están incluidas en las 81; el smoke Docker es una verificación adicional.

| Archivo de src/backend | Líneas % | Ramas % | Funciones % |
|---|---:|---:|---:|
| modulos/carta-qr/calcular-vencimiento.js | 100 | 100 | 100 |
| modulos/carta-qr/controlador.js | 100 | 100 | 100 |
| modulos/carta-qr/normalizar-items.js | 100 | 100 | 100 |
| modulos/carta-qr/repositorio-mysql.js | 100 | 100 | 100 |
| modulos/carta-qr/rutas.js | 100 | 100 | 100 |
| modulos/carta-qr/servicio.js | 100 | 100 | 100 |
| configuracion.js | 100 | 100 | 100 |
| errores.js | 100 | 100 | 100 |
| eventos.js | 100 | 100 | 100 |
| servidor.js | 52,08 | 66,67 | 33,33 |
| apagado.js | 7,69 | 100 | 0 |
| Total medido | 86,26 | 99,14 | 90,91 |

Fuente: [salida V8 completa](evidencias/ci/pruebas-cobertura.txt). El inventario contiene los once archivos; el promedio no oculta las filas de arranque/apagado. El smoke ejecuta esos procesos fuera del instrumento V8 y no aumenta su porcentaje. El objetivo del núcleo es ≥80 % de ramas por archivo; se cumple en sus seis archivos. El 100 % de ramas de apagado.js, con 0 % de funciones, no acredita el comportamiento del cierre. No se informa cobertura de condiciones o sentencias como equivalente.

Acorn 8.19.2 mide **39 funciones en 11 archivos**: máximos de **24 líneas físicas, v(G) 7, anidamiento 2 y 4 parámetros**. Los objetivos S10 son 30/10/3/3. Hay un hallazgo: cuatro parámetros en errores.js:2, firma exigida por Express para middleware de errores. Su justificación técnica está en el PR #69 y [calidad.json](evidencias/ci/calidad.json); no se atribuye aceptación a otro integrante. El analizador mide cuerpos de funciones anidadas por separado y no reemplaza la revisión humana de nombres y responsabilidades.

jscpd 5.4.2, mínimo cinco líneas y 35 tokens: **0 clones, 0 de 342 líneas duplicadas (0 %)**. [Reporte JSON](evidencias/ci/duplicacion/jscpd-report.json). Las herramientas son dependencias de desarrollo MIT con versión exacta; no se añaden a la imagen de producción.

## Cuatro medidas de entrega

Destino: **entorno de verificación**. Ventana común: **12 de diciembre de 2026, 04:05:08–04:14:25 UTC**, equivalente al **11 de diciembre, 23:05:08–23:14:25 en Lima**, **557 segundos (9 min 17 s)**. El inicio es el timestamp del commit base y el cierre, el smoke verde de la reversión. El cierre documental posterior queda fuera de esta ventana. [Datos y criterios](metricas.json), reproducibles con `node scripts/metricas-entrega.js`.

| Medida | Valor | Ventana y muestra |
|---|---|---|
| Frecuencia de despliegue de verificación | **1 entrega normal en 9 min 17 s**, sin extrapolación semanal | Ventana común; N=1, ejecución base 48928731364. Se excluyen las dos entregas del ensayo. |
| Tiempo de entrega hasta verificación | **173 segundos** | Commit base 04:05:08 → smoke 04:08:01 UTC; N=1, promedio y mediana coinciden en esa única observación. |
| Tasa de fallos de cambio de verificación | **0 de 1 entrega normal con fallo observado** | Ventana común; N=1. Observación del smoke del runner, sin vigilancia de un servicio permanente. El ensayo no es un cambio fallido. |
| Tiempo de restauración | **No calculable** | Ventana común; N=0 incidentes reales. Motivo: no se observó un incidente. Acción: registrar detección y smoke de recuperación cuando exista; no estimar ni usar cero segundos. |

En la misma ventana se integraron tres PR a develop (#69, #70, #71); es frecuencia de integración, no de despliegue. El panel S04 usaba tiempo hasta la fusión (40,8 h promedio, 0,7 h mediana; 8 PR en 21 días) y 6 integraciones a develop (2/semana). Es una línea de partida histórica con otra definición, ventana y muestra; no se presenta como una mejora causal frente a estos 173 segundos.

Las tres ejecuciones de entrega del tronco terminaron verdes y ninguna roja. Duraciones desde el primer job al último: **171, 145 y 150 segundos; mediana 150 s; N=3**. Fuentes: jobs-base, jobs-marca y jobs-reversion en [evidencias](evidencias/). Los PR y el ensayo negativo no se incluyen en ese recuento del tronco.

## Auditoría de configuración

La [matriz heredada](matriz-heredada.json) transcribe **131 RF únicos**, en el orden del Anexo C, tabla 60, pp.67–71 de la especificación oficial v1.0. Se cita sin modificar la fuente. La [auditoría completa](auditoria.md), también en [JSON](auditoria.json), cruza CU/DP, operaciones OpenAPI, pruebas, commit/ejecución, veredicto funcional, veredicto físico y acción. El contraste físico usa SAD v2.0, §§12.1–12.3, tablas 12–13, pp.17–19.

RF-CAT-13, RF-CAT-14 y RF-CAT-15 tienen evidencia parcial del backend CU-06. El sistema no incluye selección/modificación visual del carrito ni consumo controlado de la referencia. Por tanto, ninguno se certifica funcionalmente completo. Los otros 128 requisitos carecen de implementación en el inventario y llevan la acción de implementar y verificar sus componentes; no se supone una exclusión aprobada del MVP.

El inventario confirma presencia o ausencia de componentes y asocia el contrato. No equivale a ejecutar funcionalmente un requisito inexistente. Cada fila mantiene esta diferencia para que un pipeline verde no se interprete como conformidad de toda la especificación. El documento de entrega conserva las 131 filas y ocho columnas, sin sustituirlas por ejemplos.

La instantánea versionada de la auditoría corresponde al commit medido de reversión. En cada CI se regenera con el SHA exacto de esa ejecución; los artefactos de la etiqueta producto-2 contienen el inventario y los veredictos de su propio corte. Un cambio de código exige volver a verificar las filas afectadas.

## Recuento y versión

- Entregas con smoke verde en la ventana: **3**, una normal y dos del ensayo.
- PR de separación de entrega comprobado: **#69**, con los dos jobs omitidos; los PR #70 y #71 repiten esa separación.
- Reversiones ensayadas: **1**, con imagen, inicio y smoke verde registrados.
- Requisitos heredados: **131/131 inventariados**, con dos veredictos y acción; tres con evidencia parcial, 128 sin implementación.
- Medidas de entrega: **3 calculadas con N=1 y 1 no calculable con N=0**, con motivo y acción; calidad con herramientas, criterio, commit y ejecución.

Las [notas de versión v1.0](notas-version.md) describen capacidades, alcance conocido y plataforma. `producto-2` identifica el corte consolidado después de comprobar su ejecución; la etiqueta no sustituye los veredictos de la auditoría.

## Reproducción y referencias

```sh
npm ci
npm run build
npm run test:coverage
npm run validate:contract
npm run test:contract
npm run quality
npm run audit:configuration
node scripts/metricas-entrega.js
```

La ejecución Docker se realiza en Actions y no requiere Docker ni WSL en el equipo de trabajo. Tarea: [#67](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo/issues/67).

- [Práctica S16](https://docs.google.com/document/d/11QGI9ML14YCE4yJZ8LeTvCgaBzijMHqSUEOuWqb_nao/edit) y [guía de referencia S16](https://docs.google.com/document/d/1EI7AYKiKyQ60MY6K_n9lntOBrXdx_pqFU2udgs1mY8E/edit), apartados 2–13.
- [Especificación oficial v1.0](https://drive.google.com/file/d/1u85MurFS3QOpN4VTmAZT3XOOpwC7Mtz2/view), tabla 60, y [SAD oficial v2.0](https://drive.google.com/file/d/1pkGe0Enzoy8yWgddrdrTsp0XyPoOAB9R/view).
- [Informe S16](https://docs.google.com/document/d/1J6JpdJKJnZXcRFrQPcr0qJ0hsoFs8mldgZ3AQyYaXOE/edit), con tablas y matriz de auditoría.

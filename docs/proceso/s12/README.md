# HELA — Pruebas del núcleo y cobertura S12

Equipo Nexo · Ingeniería de Software I · UNJBG

## Alcance y ejecución

La tarea [#51](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo/issues/51) verifica CU-06, creación de pedidos temporales de carta QR. El núcleo implementado al corte contiene el servicio, repositorio en memoria, controlador y rutas de `src/backend/modulos/carta-qr/`. El cálculo de vencimiento se extrae a una función pura sin alterar el contrato HTTP ni la vigencia configurada.

Entorno de medición: Windows, Node.js **24.11.1**, `node:test` y `node:assert/strict`. La cobertura utiliza Node/V8 con `--experimental-test-coverage`; no se agregan dependencias de pruebas. Los tiempos son de ejecuciones locales y no constituyen un umbral de rendimiento.

```sh
npm ci
npm test
npm run test:unit
npm run test:coverage
```

`npm test` ejecuta todas las pruebas. `test:unit` ejecuta las pruebas del servicio, repositorio, controlador y cálculo sin abrir servidores ni conectarse a una base de datos. Las trece pruebas HTTP heredadas usan un servidor local efímero y se contabilizan como integración.

## Mapa de riesgo y criterio

| Alcance | Riesgo y motivo | Criterio de salida |
|---|---|---|
| Carta QR / CU-06 | Medio: valida estructura, opciones, observaciones y vencimiento de pedidos temporales. Los errores pueden impedir o alterar el ingreso de pedidos. | Objetivo para S17: al menos 80 % de ramas por archivo del núcleo, complementado con valores límite e inserción de defectos. |
| Pedidos oficiales y caja | Riesgo alto previsto por su impacto en importes y pagos. No hay implementación de estos módulos en el árbol medido. | Definir y verificar decisiones y condiciones al implementar; la cobertura V8 de esta entrega no acredita ese criterio. Sin cifra medida. |
| Comandas | Riesgo medio previsto por el enrutamiento de preparación. No hay implementación en el árbol medido. | Evaluar ramas al implementar. Sin cifra medida. |

La clasificación distingue el núcleo existente de las áreas planificadas. No se crean módulos vacíos ni pruebas de funciones inexistentes para completar la tabla. Los documentos de requisitos y arquitectura permanecen como fuentes de esas funcionalidades.

## Línea de partida

Base: `142c5251b4cf2d5c86309fc0c1760d480e880e69` (`develop`). Se ejecutó, antes de añadir las pruebas S12:

```sh
node --test --experimental-test-coverage --test-coverage-include="src/backend/modulos/**/*.js"
```

Resultado observado: **13/13**, sin fallos ni omisiones, **1155,0666 ms**. La salida inicial se registró durante la ejecución de preparación; las cifras siguientes transcriben esa medición.

| Archivo anterior | Líneas % | Ramas % | Funciones % |
|---|---:|---:|---:|
| controlador.js | 89,29 | 80,00 | 100,00 |
| repositorio.js | 77,78 | 100,00 | 66,67 |
| rutas.js | 100,00 | 100,00 | 100,00 |
| servicio.js | 95,20 | 91,43 | 100,00 |
| Total de archivos medidos | 92,97 | 91,11 | 93,75 |

## Pruebas y ciclos

`test/carta-qr-unitario.test.js` contiene **35 pruebas de caracterización** del código existente. Pasaron antes de modificar el servicio, en el commit `b65e54f`; no se cuentan como ciclos TDD. Cubren configuración inválida, estructura del pedido, opciones, 500 puntos Unicode, copias de datos, aislamiento del repositorio y propagación de fallos inesperados.

`test/vencimiento.test.js` contiene tres casos desarrollados en secuencia. Autor registrado: **Juniorcoderw / Helber Junior Lope Apomayta**. Las salidas roja y verde completas están en `evidencias/` y acompañan a los commits del ciclo.

| Ciclo | Prueba y rojo observado | Estrategia del verde | Revisión/refactorización | Commit |
|---|---|---|---|---|
| 1 | Sumar un minuto a una fecha conocida. `MODULE_NOT_FOUND`: la función aún no existía. | Fingirlo: devolver la fecha esperada para el primer caso. 49/49 en la suite completa. | Se revisa la función mínima; no se introduce una abstracción adicional. La constante provisional se elimina al triangular el ciclo 2. | `9e62bbb` |
| 2 | Otra fecha, tres minutos y cambio de año. `ERR_ASSERTION`: fecha fija distinta de la esperada. | Triangular: calcular fecha de inicio más minutos convertidos. 50/50 en la suite completa. | Extraer `MILISEGUNDOS_POR_MINUTO` y sustituir la fórmula del servicio por la función probada. | `2086a38` |
| 3 | Minutos cero, negativos, fraccionarios, texto o no finitos. `Missing expected exception (RangeError)`. | Implementación obvia: validar entero positivo antes de calcular. 51/51 en la suite completa. | Guard clause antes de la conversión; el camino válido conserva una sola expresión de cálculo. | `14648aa` |

El primer rojo es de carga del módulo nuevo; los ciclos 2 y 3 fallan en aserciones de comportamiento. No se presentan las pruebas de caracterización como rojos previos a la implementación heredada. No se atribuyen ciclos ni revisiones a los demás integrantes.

## Inserción de defecto y restauración

Sobre el cálculo del commit `14648aa` se sustituyó temporalmente la multiplicación por división:

```diff
- inicio + vigenciaMinutos * MILISEGUNDOS_POR_MINUTO
+ inicio + vigenciaMinutos / MILISEGUNDOS_POR_MINUTO
```

`node --test test/vencimiento.test.js` terminó con código 1: **dos fallos y un caso aprobado**, en **286,0753 ms**. El primer caso falló al devolver `2026-12-11T12:00:00.000Z` en vez de `2026-12-11T12:01:00.000Z`. Fuente: [salida del ensayo](evidencias/mutacion-detectada.txt).

Se restauró el archivo mediante `finally`; el operador incorrecto no forma parte del contenido final. Después se ejecutó `npm run test:unit`: **38/38**, sin fallos ni omisiones, **303,7497 ms**. Fuente: [unitarias restauradas](evidencias/unitarias-final.txt). Esto acredita un defecto insertado y uno detectado en este alcance; no constituye una campaña exhaustiva de mutación.

## Cobertura final

Código fuente medido: `14648aac8b13f22bbb4afdfeeed59ca6cb0bfc40`. Los cambios posteriores de esta entrega son comandos de npm, política y evidencia documental. Los archivos de producción y pruebas medidos se conservan sin cambios.

Fuente: [salida completa de cobertura](evidencias/cobertura-final.txt), comando `npm run test:coverage`. Resultado: **51/51**, cero fallos y cero omisiones, **1682,3984 ms** con cobertura activada.

| Archivo | Procedencia | Líneas % | Ramas % | Funciones % |
|---|---|---:|---:|---:|
| calcular-vencimiento.js | Nuevo S12 | 100,00 | 100,00 | 100,00 |
| controlador.js | Anterior | 100,00 | 100,00 | 100,00 |
| repositorio.js | Anterior | 100,00 | 100,00 | 100,00 |
| rutas.js | Anterior | 100,00 | 100,00 | 100,00 |
| servicio.js | Anterior, cálculo refactorizado S12 | 100,00 | 100,00 | 100,00 |
| Total de archivos medidos | Núcleo carta QR | 100,00 | 100,00 | 100,00 |

La herramienta informa líneas, ramas y funciones; no se informa cobertura de sentencias o de condiciones como si fueran equivalentes. Se cotejó la salida con el inventario de cinco archivos del módulo. Se excluyen servidor, herramientas, dependencias y archivos de prueba mediante el filtro explícito. Los módulos planificados sin código no forman parte del denominador. El 100 % de V8 describe la ejecución de este alcance; no demuestra que todo el sistema esté implementado ni que no existan defectos.

## Recuento y respuesta de la semana

1. Tronco del corte: 13 pruebas heredadas en la medición inicial. Rama S12: 51 aprobadas, 38 unitarias y 13 de integración. El resultado de la rama no se presenta como ejecución del tronco.
2. Registro de Helber: tres secuencias observadas, con la revisión de refactorización descrita arriba. No hay ciclos S12 verificados de Oscar, Alex o Elvis en este cambio.
3. Cobertura: tabla inicial por archivo y tabla final del núcleo existente; código nuevo identificado de forma separada.
4. Inserción de defectos: uno insertado, uno detectado y restaurado.
5. PR S12 integrados al corte de preparación: cero. La integración requiere revisión independiente y ejecución sobre el contenido final.

La función seleccionada para responder la pregunta desafiante es `calcularVencimiento`, usada por `crearPedidoTemporal`. Cambiar la conversión de minutos hizo fallar las pruebas de fecha en 286,0753 ms de ejecución de la suite del ensayo. Al ejecutar estas pruebas antes de integrar, el equipo recibe el fallo antes de publicar el cambio. Esta entrega no incorpora CI: su automatización corresponde a S15.

La aceptación completa de S12 exige la participación individual prevista por la guía, revisión de otro integrante e integración con la suite completa en verde. Los ciclos de compañeros y la revisión deben proceder de sus contribuciones reales.

## Referencias

- [Guía práctica oficial S12](https://docs.google.com/document/d/1-_NQCMyvbEBnVdR_JT-iMwGDprBxEquscS7PPjbguzU/edit).
- [Referencia rápida S12](https://docs.google.com/document/d/12Ak9IQo3MrEui30cvagznpV-dxG-QSgSQ0IGf_1rVZk/edit), apartados 7 a 12.
- [Node.js 24.11.1: cobertura de pruebas](https://nodejs.org/download/release/v24.11.1/docs/api/test.html#collecting-code-coverage).
- Contrato `docs/contratos/hela-openapi-v0.2.1.yaml`, `PedidoTemporalCrear` y `PedidoTemporal`.

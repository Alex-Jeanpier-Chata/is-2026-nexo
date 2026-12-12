# HELA — Contrato y construcción automática S15

Equipo Nexo · Ingeniería de Software I · UNJBG

## Resultado y alcance

El contrato vigente es **hela-openapi-v0.2.2.yaml**, OpenAPI 3.0.3. El validador acepta sus **61 rutas, 76 operaciones y 89 esquemas**. La línea base 0.2.1 se conserva intacta.

El núcleo implementa una operación pública: `POST /api/v1/publico/carta/{codigoQr}/pedidos-temporales`, `crearPedidoTemporal`, CU-06. Sus estados producibles **201, 400 y 500** tienen pruebas HTTP contra los esquemas del contrato. Los estados declarados 404, 409 y 422 quedan identificados como reservados sin disparadores definidos en el núcleo actual; no se inventan reglas para producirlos.

La [matriz completa](matriz-conformidad.md) contiene **76 filas**, en el orden del contrato, con operationId, caso de uso, estado, códigos, pruebas, commit y motivo. Las otras 75 operaciones se mantienen para la auditoría de alcance S16; no se presentan como implementadas ni validadas. La versión [JSON](matriz-conformidad.json) permite cotejar el recuento.

## Verificaciones

Fuente: [CI verde del tronco, ejecución 48926151913](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo/actions/runs/48926151913), commit **ae9844cc21174865734628d7cd6deaa4b16e5cd0**.

| Control | Resultado |
|---|---|
| Instalación | npm ci, versiones resueltas en package-lock.json |
| Construcción JavaScript | Sintaxis válida en src, scripts y test |
| Suite completa | **81 aprobadas, 0 fallidas y 0 omitidas; 549,312603 ms** |
| Documento OpenAPI | Aceptado; referencias locales resueltas y comprobaciones de operationId y parámetros de ruta |
| Suite contractual específica | **11 aprobadas; 422,528919 ms**; sus casos ya forman parte de las 81 de la suite completa |
| Imagen | Docker build terminado, sin publicar ni desplegar |
| Matriz | 76 operaciones con estado y evidencia |

La suite contractual reúne ocho casos HTTP de CU-06 y tres comprobaciones de sensibilidad del validador. Verifica estado, Content-Type, campos obligatorios, tipos, formatos y propiedades adicionales. Las pruebas de éxito comprueban la ausencia de campos ajenos de forma explícita, aunque el contrato omita additionalProperties. Las peticiones usan un servidor local efímero y repositorios de prueba; CI no necesita credenciales ni una base externa.

```sh
npm ci
npm run build
npm test
npm run validate:contract
npm run test:contract
npm run matrix:contract
```

Herramientas: Node.js 24.11.1, node:test, fetch, Swagger Parser 13.1.0, Ajv 8.20.0 y ajv-formats 3.0.1. Las tres herramientas adicionales son devDependencies de versión exacta y licencia MIT; no se incluyen en la instalación de producción del Dockerfile.

## Decisiones de conformidad

| Diferencia | Decisión y evidencia |
|---|---|
| Los ítems y opciones podían devolver campos adicionales recibidos del cliente. | Corrección del código: normalizar las propiedades declaradas antes de guardar y responder. Las pruebas observan primero `Propiedad no declarada: $.items[0].interno` y después el resultado conforme. PR #63. |
| Un fallo de persistencia produce HTTP 500, ausente en la línea base. | Ampliación de interfaz en PR propio #62, aprobada por Helber Lope como custodio: versión 0.2.2, respuesta 500 con esquema Error. La comparación semántica confirma que solo cambian info.version y esa respuesta. |
| 404, 409 y 422 están declarados para CU-06, sin condiciones implementadas en el núcleo. | Se conserva la declaración y se registra el alcance. Los casos requieren decisión funcional antes de añadir comportamiento. La matriz distingue tres códigos probados de los seis declarados. |

El contrato no se modifica para eliminar el control de campos adicionales. Los errores de infraestructura no se convierten en HTTP 201 ni en un error del pedido. Sus respuestas excluyen detalles SQL y credenciales.

## Flujo de integración continua

`.github/workflows/ci.yml` se dispara con cada PR hacia develop/main y cada push a esas ramas. `build-and-test` ejecuta instalación limpia, construcción JavaScript, suite completa, validación OpenAPI, pruebas contractuales y construcción Docker. Bash con pipefail propaga el primer fallo. El límite es de diez minutos; las ejecuciones observadas del flujo tardaron menos de un minuto.

Permisos: contents:read. Acciones fijadas a SHA completos. NODE_ENV=test es configuración inocua. El flujo S15 no contiene secretos de destino, publicación o despliegue; la construcción manual de S14 es un flujo separado.

La política está en CONTRIBUTING, incorporada por su propio PR #61. La incorporación del código y CI corresponde al PR #63, integrado después de comprobar su ejecución verde [48925977657](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo/actions/runs/48925977657).

## Ensayo de rechazo

El [PR #65](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo/pull/65) añade deliberadamente `interno: true` a la respuesta 201, sin cambiar el contrato. La [ejecución 48926171070](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo/actions/runs/48926171070) termina en FAILURE: dos pruebas contractuales detectan `Propiedad no declarada: $.interno`. La ejecución completa dura veinte segundos. El PR está cerrado sin merge y el commit de ensayo `0383b8f` no pertenece al tronco.

También se conserva el rojo inicial del PR #63, [48925776435](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo/actions/runs/48925776435), por HTTP 500 no declarado. La aprobación del contrato y su adopción llevan al verde de ese PR. Del término de la ejecución roja (03:33:49 UTC) al término de la verde (03:36:15 UTC) transcurren **146 segundos**; no es un incidente del tronco.

## Comprobación obligatoria y contingencia

El check `build-and-test` existe y se ejecuta. Su obligatoriedad administrativa en develop está en el [issue #64](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo/issues/64), asignado a Alex. La cuenta de trabajo tiene escritura, sin administración; la actualización del endpoint de protección devuelve HTTP 404. Se conserva la protección vigente y se aplica la contingencia de la guía: comprobar el verde antes de integrar.

Configuración para la administración: required status check `build-and-test`, strict=true, sin retirar revisión ni otras reglas. La ejecución roja demuestra detección y fallo del flujo; **no se presenta como prueba de que el botón de merge estuviera bloqueado**. El ajuste administrativo se mantiene abierto hasta verificarlo.

## Recuento

| Cifra de la guía | Valor al corte de la ejecución del tronco |
|---|---|
| Operaciones implementadas / con prueba en CI | 1 / 1 en los estados producibles de CU-06; las 76 operaciones están inventariadas |
| Estados declarados / cubiertos | 6 / 3: 201, 400 y 500; 404, 409 y 422 reservados |
| Diferencias de comportamiento detectadas / resueltas | 2 / 2: campos adicionales y respuesta de infraestructura |
| Ejecuciones rojas del CI en el tronco / corregidas | 0 / 0; el rojo corregido y el ensayo corresponden a PR |
| PR integrados desde que existe el flujo / con check verde / aprobación externa registrada | PR #63: 1 / 1 / 0; la decisión de custodia del PR #62 está registrada por separado |

La prueba de la pregunta desafiante debe cubrir tanto el éxito como el recurso ausente antes de declarar una operación validada. Un 200 vacío no se acepta como equivalente a un 404 declarado. En CU-06, la comprobación explícita de propiedades detecta la diferencia antes de integrar y no espera a que la descubra un cliente.

En el caso teórico de éxito más respuesta default, default cubre códigos sin respuesta explícita; la conformidad depende también de su esquema. Los errores conocidos deben describirse de manera explícita. La fila se verifica con una prueba de ese 404 y, si requiere una ampliación de interfaz, se tramita como cambio de contrato aprobado, sin asumir que todo 404 es conforme.

## Evidencias y referencias

[Salidas de CI y del ensayo](evidencias/). Tarea principal: [#60](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo/issues/60). Matriz vinculada al commit y ejecución verde del tronco.

- [Práctica oficial S15](https://docs.google.com/document/d/17N7R52z9bTB4PqXJkFWNOBkJxD9tI68rdn11mRrNcAE/edit).
- [Referencia rápida S15](https://docs.google.com/document/d/1sOS2huNMj0tl8zS7ngEhmE7j4qX6-ClMv1zC31Gcya8/edit).
- [Swagger Parser](https://apidevtools.com/swagger-parser/), [Ajv y formatos](https://ajv.js.org/packages/ajv-formats.html).
- OpenAPI 3.0.3: respuestas y respuesta default; SWEBOK v4.0, KA 4 § 4.1 y KA 5 § 2.2.10; Forsgren et al. (2018), caps. 4 y 7.

# HELA — Guía de contribución y gestión de versiones

**Equipo Nexo · Ingeniería de Software I · UNJBG · 2026-II**

| Control documental | Registro |
|---|---|
| Versión de la guía | 1.1 — revisión para integración |
| Última actualización | 11 de diciembre de 2026 |
| Última versión aprobada | 1.0, aprobada por Oscar Fabian Choque Palza en el [PR #49](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo/pull/49#pullrequestreview-5851806220) |
| Fecha de aprobación de la versión 1.0 | 10 de noviembre de 2026, 19:43 (America/Lima) |
| Aprobación de la versión 1.1 | Se registra al aprobar este cambio mediante PR |
| Instancia de aprobación | Equipo Nexo, bajo coordinación de Oscar Fabian Choque Palza |
| Repositorio | [Alex-Jeanpier-Chata/is-2026-nexo](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo) |

## 1. Propósito y alcance

Esta guía establece cómo el Equipo Nexo propone, desarrolla, revisa, integra y versiona las modificaciones de **HELA**, un sistema de gestión para restaurantes. Se aplica al código, las interfaces, la documentación, la configuración y las dependencias del repositorio.

El trabajo se organiza alrededor de cambios pequeños, tareas identificables y revisión entre integrantes. **Ningún cambio se integra en el tronco sin un pull request (PR) aprobado por una persona distinta de su autor y sin registrar el control de comportamiento correspondiente.**

La guía complementa los [acuerdos de desarrollo del equipo](docs/proceso/HELA_Guia_Desarrollo_y_Contribucion_v1.0.md), el [estándar de construcción S10](docs/proceso/HELA_S10_Estandar_Construccion_v1.1.md) y los acuerdos de organización de la Semana 03. No reemplaza requisitos, decisiones de arquitectura ni contratos de interfaces previamente aprobados.

## 2. Integrantes y responsabilidades

Las funciones se distribuyen conforme a los roles existentes del equipo y a las verificaciones del estándar S10. La coordinación asigna responsables concretos a cada tarea en su issue; una persona puede desempeñar varias funciones, **pero nunca aprobar su propio PR**.

| Integrante | Función principal | Responsabilidades en el proceso de contribución |
|---|---|---|
| **Oscar Fabian Choque Palza** | Coordinación del equipo | Coordina el tablero y las tareas, supervisa plazos y excepciones de ramas, consolida las métricas de Git y valida con el equipo la versión que se cerrará. Revisa formato y criterios de medición según S10. |
| **Alex Jeanpier Chata Chino** | Administración del repositorio e integración | Revisa y administra las protecciones de `develop` y `main`, coordina las integraciones y la publicación de etiquetas anotadas. Comprueba los aspectos técnicos de funciones, dependencias y conflictos de integración, según su alcance. |
| **Helber Junior Lope Apomayta** | Custodia de OpenAPI y coherencia técnica | Verifica que los cambios de interfaces y documentación conserven el contrato OpenAPI y la terminología de HELA. Revisa nombres y convenciones del código cuando correspondan y contribuye a la revisión cruzada de PR. |
| **Elvis Ronald Arocutipa Quispe** | Consolidación y control de entregables | Consolida evidencias, notas de versión e informes; verifica comentarios, documentación y registro de controles de comportamiento. Coordina la revisión humana de los cambios conforme al estándar S10. |

**Responsabilidades compartidas.** El **autor** desarrolla y verifica el cambio; el **revisor** comprueba el contenido de otra persona; el **integrador** confirma aprobaciones y controles antes de fusionar; y el **responsable del issue** actualiza la tarea y conserva la evidencia. Si Alex es autor de un PR, la revisión debe hacerla otro integrante; la administración del repositorio no sustituye la aprobación independiente.

El equipo procura emitir un primer comentario de revisión dentro de las 24 horas siguientes a la apertura de un PR, conforme a los acuerdos S03. Las menciones directas se responden dentro de las 24 horas hábiles.

## 3. Flujo de trabajo

1. **Registrar la tarea.** Todo cambio parte de un issue o elemento del tablero que identifique el objetivo, su responsable, las referencias y los criterios de aceptación. Las dependencias o decisiones pendientes se declaran antes de iniciar el trabajo.
2. **Crear una rama de tema.** Se parte de `develop` actualizado y se trabaja únicamente sobre el alcance de la tarea.
3. **Realizar y registrar cambios.** Se aplican los estándares vigentes, se preparan commits coherentes y se mantiene la referencia al issue.
4. **Comprobar el resultado.** El autor ejecuta las verificaciones aplicables y registra los comandos o procedimientos, resultados y limitaciones reales.
5. **Solicitar revisión.** Se abre un PR dirigido a `develop`, utilizando la [plantilla del repositorio](.github/PULL_REQUEST_TEMPLATE.md). Otro integrante evalúa el cambio y formula observaciones cuando corresponda.
6. **Integrar y cerrar.** Una vez resueltas las observaciones y vigente la aprobación, se integra el PR. El responsable actualiza el issue con los enlaces y las evidencias de aceptación.

HELA utiliza Git, Node.js y npm. El entorno se obtiene del repositorio oficial y las dependencias se instalan con `npm ci`. Los controles actualmente disponibles incluyen `npm test` y, para cambios de Git, `git diff --check` o `git diff --cached --check`. Los comandos que todavía no figuren en `package.json` no se consideran controles implementados.

## 4. Política de ramas

**R-01. Tronco y rama estable.** `develop` es el tronco operativo donde se integran los cambios revisados; `main` conserva los estados estables. La incorporación de `develop` a `main` también exige PR y revisión. No se realizan cambios directos a ninguna de las dos ramas.

- *Fundamento:* acuerdos Nexo S03; Forsgren, Humble y Kim (2018, cap. 4).
- *Verificación:* Alex, o el integrador designado, comprueba las ramas de origen y destino, el PR y su historial.

**R-02. Nomenclatura.** La forma ordinaria es `<tipo>/sNN-<descripcion>`, donde **`sNN` es la semana académica del curso**, escrita con dos cifras (`s03`, `s10`, `s11`); no representa el número de sprint. Los tipos admitidos son `feat`, `fix`, `docs`, `refactor`, `test` y `chore`. Ejemplo: `docs/s11-guia-contribucion`.

Para una tarea de mantenimiento sin semana específica se utiliza `<tipo>/issue-<numero>-<descripcion>`; por ejemplo, `fix/issue-28-validacion-pedido`. La referencia al issue se mantiene también en el PR.

- *Fundamento:* convención de Nexo S03; Chacon y Straub (2014, sec. 3.4); extensión para tareas no semanales acordada en esta guía.
- *Verificación:* el revisor compara el nombre de la rama con la tarea vinculada.

**R-03. Vida de las ramas.** Se procura integrar cambios en menos de un día. El límite ordinario de Nexo es **tres días calendario**, medido desde el primer commit hasta la integración, conforme al acuerdo S03 y a la disponibilidad académica del equipo. La referencia de *Accelerate* es una duración inferior a un día, por lo que cualquier periodo mayor debe justificarse.

Cuando exista riesgo de superar el límite, el autor informa el impedimento dentro de las 24 horas de detectarlo y solicita una excepción **antes del vencimiento**, en el issue o tablero. La solicitud indica motivo, alcance pendiente, responsable y nueva fecha de revisión. **Oscar autoriza o rechaza la excepción** tras revisar su impacto con Alex; la decisión y fecha quedan registradas en el issue. Si Oscar es el solicitante, **Alex registra la autorización con la revisión de otro integrante** para evitar una autoaprobación. Siempre se prefiere dividir la tarea en cambios verificables.

- *Fundamento:* acuerdos Nexo S03; Forsgren, Humble y Kim (2018, cap. 4); regla de partición S11.
- *Verificación:* Oscar coteja fechas y excepciones documentadas; Elvis comprueba que se conserven en el informe cuando corresponda.

**R-04. Ramas simultáneas.** Se mantiene un máximo operativo de **tres ramas de tema activas**, sin contar `develop` y `main`; el equipo procura trabajar con menos. Este umbral debe evaluarse con los resultados reales del equipo frente a la referencia de menos de tres ramas activas de *Accelerate*.

- *Fundamento:* decisión de organización del equipo a ratificar en el PR; Forsgren, Humble y Kim (2018, cap. 4).
- *Verificación:* Oscar revisa las ramas remotas y su asociación con tareas activas.

**R-05. Integración y conservación.** Ninguna rama se integra sin PR, aprobación independiente y control de comportamiento documentado. No se permite reescribir de manera forzada el historial compartido, ni eliminar las ramas principales. Las ramas de tema ya integradas se retiran cuando se comprueba que su trabajo está en el tronco; las pendientes se integran, dividen o cierran conservando su trazabilidad.

- *Fundamento:* regla de integración S11; Chacon y Straub (2014, secs. 3.6 y 6.2).
- *Verificación:* Alex comprueba el historial, las aprobaciones y el registro de las decisiones en el issue.

## 5. Política de commits

**C-01. Mensajes.** Los commits se escriben en español con el formato `<tipo>: <acción en imperativo>`. El asunto es específico y, de preferencia, de unos 50 caracteres. Se evita «cambios varios» o «avance».

**C-02. Unidad de cambio.** Cada commit contiene una modificación lógica y coherente con la tarea; las acciones distintas se registran por separado.

**C-03. Motivo y trazabilidad.** Cuando sea necesario, el cuerpo del mensaje explica por qué se modificó el comportamiento o la estructura, separado del asunto por una línea en blanco. El asunto o el cuerpo hace referencia al issue. En refactorizaciones se identifica también la heurística de S10.

**C-04. Comprobación previa.** Antes de confirmar se revisan las diferencias y se ejecuta `git diff --check`; para cambios ya preparados se utiliza `git diff --cached --check`. Los errores se corrigen antes del commit. Los mensajes anteriores a la adopción de esta política se conservan sin reescribir el historial publicado.

Ejemplo:

```text
refactor: simplifica la validación del pedido

Aplica la heurística G28 a la validación de CU-06.
Refs #28
```

- *Fundamento de C-01 a C-04:* Chacon y Straub (2014, sec. 5.2, pp. 130-131); convención Nexo S03; trazabilidad y heurísticas de S10-S11.
- *Verificación:* el autor comprueba las diferencias; el revisor contrasta los mensajes, su contenido y las referencias en el historial del PR.

## 6. Revisión, aprobación e integración de PR

Un PR puede aprobarse únicamente cuando cumple, según el tipo de cambio, los siguientes criterios:

1. **Alcance y trazabilidad.** Existe una tarea con criterios de aceptación y el PR explica qué cambia, por qué y qué archivos o componentes afecta.
2. **Consistencia.** La contribución respeta la arquitectura, los requisitos, el contrato OpenAPI cuando corresponda y el estándar de construcción S10.
3. **Historial.** La rama y los commits cumplen las convenciones; no se agregan archivos ajenos a la tarea.
4. **Control verificable.** El autor registra el procedimiento, la fecha y el resultado real de las comprobaciones. Para cambios de código se ejecutan las pruebas pertinentes, incluido `npm test` cuando corresponda. Para documentación se revisan contenido, enlaces y referencias.
5. **Revisión independiente.** Otro integrante examina los cambios y registra su aprobación; el autor no puede aprobarse a sí mismo.

Las observaciones del revisor se atienden en la **misma conversación del PR**. El autor responde, corrige mediante nuevos commits y solicita una nueva comprobación cuando sea necesaria. Cada comentario se marca como resuelto solo cuando la corrección está verificada o existe una decisión documentada aceptada por el revisor.

**Si se agregan commits después de una aprobación, la revisión debe renovarse antes de integrar.** Las reglas de GitHub deben invalidar aprobaciones anteriores cuando cambie el contenido; si ese ajuste aún no está activo, el integrador solicitará expresamente una nueva revisión. No se presume que la aprobación antigua cubra modificaciones posteriores.

El primer comentario de revisión debe emitirse en un máximo de 24 horas según S03. Esta primera respuesta no equivale a la aprobación definitiva.

- *Fundamento:* acuerdos Nexo S03; DoD del equipo; regla de integración S11; estándar S10.
- *Verificación:* el revisor y Alex comprueban la aprobación vigente, los comentarios resueltos y el registro del control antes del merge.

### Conflictos de integración

Si Git detecta cambios incompatibles entre la rama de trabajo y `develop`, **el autor de la rama** identifica los archivos afectados y resuelve los conflictos con la versión vigente del tronco como referencia. No se aceptan automáticamente ambas versiones ni se descartan cambios de otro integrante sin analizar su efecto.

Después de resolverlos, el autor revisa las diferencias finales, ejecuta los controles pertinentes y describe en el PR qué se decidió y qué resultado obtuvo. **Alex comprueba la solución técnica o asigna la comprobación a otro integrante cuando sea autor del cambio; Elvis contrasta el control de comportamiento.** Si la resolución introduce modificaciones posteriores a una aprobación, el PR debe ser revisado de nuevo.

No se utilizará `push --force` sobre ramas compartidas para ocultar o resolver conflictos. Si el conflicto implica un requisito o una decisión arquitectónica, se registra y acuerda su resolución antes de integrar.

- *Fundamento:* Sommerville (2016, sec. 25.1); Chacon y Straub (2014, sec. 3.6); regla de revisión S11.
- *Verificación:* diferencia final del PR, explicación del conflicto, controles ejecutados y aprobación renovada.

## 7. Protección de ramas en GitHub

Las siguientes condiciones deben estar configuradas y verificadas tanto para **`develop`** como para **`main`**:

| Condición | Efecto esperado |
|---|---|
| Exigir un PR antes de integrar | Impide incorporar cambios directamente a la rama protegida. |
| Requerir al menos una aprobación independiente | Impide que la revisión del autor sustituya a la de otro integrante. |
| Invalidar aprobaciones ante nuevos cambios | Obliga a revisar nuevamente el contenido modificado después de la aprobación. |
| Exigir la resolución de conversaciones | Evita integrar con observaciones de revisión sin resolver. |
| Bloquear eliminaciones y actualizaciones forzadas | Protege el historial y las líneas base compartidas. |

**Alex** administra estas reglas y verifica su efecto con Oscar. Si una protección no puede aplicarse por permisos o restricciones de GitHub, se registra la limitación en el issue correspondiente y **no se declara configurada**. Hasta corregirla, el integrador debe comprobar manualmente las mismas condiciones y dejar evidencia en el PR.

No se declara como obligatorio un control automático que todavía no esté implementado. El trabajo de automatización se incorpora únicamente cuando haya sido aprobado e integrado.

- *Fundamento:* regla de integración y configuración del curso S11; acuerdos Nexo S03; documentación oficial de GitHub sobre reglas de protección.
- *Verificación:* Alex conserva la configuración o el registro de la limitación; Oscar comprueba que las integraciones cumplan la política.

## 8. Dependencias y documentación técnica

**D-01. Registro reproducible.** Las dependencias se declaran en `package.json` y sus versiones resueltas se conservan en `package-lock.json`. La instalación reproducible se realiza mediante `npm ci`.

**D-02. Versiones controladas.** Las dependencias directas nuevas se incorporan con versión exacta. Una declaración anterior distinta se ajusta mediante un cambio específico, revisado, sin añadir modificaciones ajenas a otros PR.

**D-03. Incorporación responsable.** Toda dependencia nueva requiere un PR que responda las tres preguntas de la práctica S11:

1. ¿Qué problema resuelve y por qué las bibliotecas estándar o las dependencias existentes no lo cubren? Indicar qué funcionalidad se reutiliza y las alternativas consideradas.
2. ¿Qué impacto tiene en el tamaño, rendimiento y mantenibilidad del árbol de dependencias, incluidas las transitivas? Indicar cómo se comprobó el impacto y los riesgos conocidos.
3. ¿Qué licencia tiene, quién la mantiene y cuál es su actividad de mantenimiento? Enlazar las fuentes consultadas e indicar la fecha de evaluación.

El revisor comprueba las respuestas y sus evidencias antes de aprobar. No se presume que una dependencia está justificada solo porque la instalación o las pruebas terminan correctamente.

**D-04. Actualización y retiro.** Los cambios de versiones o eliminación de dependencias se justifican y se comprueba su impacto antes de integrarlos.

Actualmente, Express se declara como `^5.2.1` en `package.json`, mientras que el archivo de bloqueo registra la versión resuelta `5.2.1`. Su adecuación a una versión directa fija requiere una tarea específica; no se modifica incidentalmente en un PR documental.

- *Fundamento de D-01 a D-04:* IEEE Computer Society (2024, SWEBOK v4.0, KA 4, sec. 2.4); regla de dependencias del curso S11.
- *Verificación:* Alex revisa la necesidad, las versiones y el control de comportamiento; Elvis comprueba que la justificación y la evidencia queden registradas.

### Actualización de documentación

El **autor de una modificación** actualiza, dentro del mismo PR, los documentos necesarios para que el repositorio refleje su estado real:

| Tipo de modificación | Documentación que debe revisarse | Verificación principal |
|---|---|---|
| Interfaces HTTP, solicitudes o respuestas | Contrato OpenAPI y referencias asociadas | **Helber** contrasta el contrato y su implementación. |
| Arquitectura, responsabilidades de módulos o decisiones técnicas | Documentos de arquitectura y decisiones vigentes | **Alex** verifica la coherencia con el diseño aprobado. |
| Dependencias, comandos o configuración del entorno | `package.json`, `package-lock.json` y guías de ejecución afectadas | **Alex** comprueba la configuración; **Elvis** revisa que las instrucciones sean consistentes. |
| Funcionalidad o criterios de aceptación | Especificación y documentación funcional relacionada, cuando corresponda | **Oscar** coordina la validación con el responsable del requisito. |
| Entregas, versiones y evidencias | Notas de versión, registro de cambios e informe correspondiente | **Elvis** consolida las referencias y evidencias. |

Cuando un cambio afecta una decisión aprobada, debe acordarse antes de modificar la documentación o su implementación. La actualización no se considera completa si deja inconsistencias entre código, contrato y documentos vigentes.

## 9. Etiquetas y gestión de versiones

**V-01. Identificación.** Las entregas se identifican con etiquetas **anotadas**. Se utiliza la forma `vMAYOR.MENOR.PARCHE`, con un sufijo descriptivo para un cierre de sprint cuando corresponda. La numeración debe reflejar el alcance efectivamente integrado y no se asigna automáticamente por la fecha.

**V-02. Decisión y preparación.** **Alex propone el número y el commit que se etiquetará** a partir del historial de `develop`. **Oscar coordina su validación y autoriza el cierre con el acuerdo del equipo**; si Oscar es autor del cambio que define la entrega, la validación cruzada debe constar expresamente. **Elvis prepara las notas** con cambios incorporados, problemas conocidos y requisitos de entorno. Helber comprueba las referencias a interfaces cuando formen parte de la entrega.

**V-03. Publicación y comprobación.** Tras el acuerdo, **Alex crea y publica la etiqueta anotada** sobre el commit aprobado. **Elvis verifica que las notas correspondan al historial** y Oscar comprueba la presencia de la etiqueta en el repositorio remoto. Una etiqueta publicada como línea base no se traslada a otro commit.

**V-04. Recuperación.** Las notas de cada entrega indican el identificador de la etiqueta, las capacidades disponibles, las limitaciones conocidas y las condiciones necesarias para reconstruir esa versión. El contenido que siga en ramas pendientes no forma parte de la entrega.

- *Fundamento de V-01 a V-04:* Chacon y Straub (2014, secs. 2.6 y 5.3); Sommerville (2016, sec. 25.4); IEEE Computer Society (2024, KA 8, sec. 6.2); acuerdo de responsabilidades del equipo.
- *Verificación:* Oscar comprueba la autorización y la etiqueta remota; Alex acredita el commit y tipo de etiqueta; Elvis coteja las notas con la versión publicada.

## 10. Cierre de tareas e incidencias

Un issue pasa a **terminado** únicamente cuando se cumple su objetivo y criterios de aceptación, el cambio está integrado en `develop`, existen una revisión independiente y controles registrados, y la documentación relacionada está actualizada. Si el issue corresponde solo a una decisión o investigación, deben existir la decisión y su evidencia verificable, sin exigir un cambio de código inexistente.

El **responsable asignado al issue** registra el resultado y añade los enlaces al PR, commits, verificaciones y documentos pertinentes. **Oscar comprueba el cumplimiento de los criterios** y coordina el cierre del elemento en el tablero. El issue de GitHub se cierra después de esa comprobación, por el responsable o la persona designada para mantener el tablero.

No se cierra una tarea solo porque se creó una rama, se realizó un commit o se abrió un PR. Si queda trabajo parcial, el issue permanece abierto o se crea uno nuevo con el alcance pendiente y sus referencias. Los impedimentos y las decisiones no resueltas deben conservarse de manera visible.

- *Fundamento:* Definición de Preparado (DoR) y Definición de Terminado (DoD) del Equipo Nexo S03; trazabilidad exigida por la práctica S11.
- *Verificación:* Oscar revisa estado y criterios; Elvis comprueba que el registro incluya los enlaces de evidencia.

## 11. Seguimiento de métricas

El cumplimiento de la política se comprueba con registros de Git y GitHub, utilizando un corte de fechas definido y sin reconstruir cifras de memoria. **Oscar recopila los datos al cierre de cada semana de trabajo y en cada cierre de sprint**; **Elvis consolida las evidencias en el informe**, y **Oscar presenta los resultados al equipo y en la entrega académica cuando corresponda**. Los demás integrantes revisan los datos de sus PR y corrigen posibles omisiones antes del cierre.

| Indicador | Criterio de medición | Evidencia |
|---|---|---|
| Ramas de tema abiertas | Cantidad de ramas activas al momento del corte, comparada con el máximo acordado. | Referencias remotas y tablero. |
| Duración de las ramas integradas | Tiempo entre el primer commit de cada rama y su integración al tronco. | Historial y fecha de integración del PR. |
| Conformidad de commits | Commits del periodo con mensajes acordes a la política, frente al total examinado. | Historial del periodo. |
| Revisión y control de PR | PR integrados con aprobación independiente y control de comportamiento anotado, frente al total integrado. | Aprobaciones, conversaciones y registros del PR. |
| Etiquetas anotadas | Número e identificación de etiquetas anotadas publicadas en el repositorio remoto. | Referencias y objetos de etiquetas. |

El informe debe indicar el periodo, el momento del corte, los resultados, las fuentes y cualquier excepción o limitación. Si una cifra no puede determinarse de manera fiable, se declara esa limitación; no se inventa ni se sustituye por una estimación silenciosa. Los registros antiguos no se reescriben para aparentar cumplimiento.

- *Fundamento:* procedimiento de recuento de la guía de referencia S11, apartado 11, y acuerdos de coordinación del Equipo Nexo.
- *Verificación:* Oscar valida los cálculos; Elvis revisa que las cifras coincidan con sus enlaces y el informe.

## 12. Referencias y control de vigencia

### Documentos del equipo y del curso

- **Equipo Nexo (08 de septiembre de 2026).** *Paquete de acuerdos del Equipo Nexo — Semana 03*, versión 0.1: acuerdos de coordinación, Definición de Preparado y Definición de Terminado. [Documento institucional](https://docs.google.com/document/d/1bq9Pmv0l-xHMwFKxcK6vDsX6mtLkdP_g/edit).
- **Equipo Nexo (2026-II).** *HELA — Guía de Desarrollo y Contribución*, versión 1.0. Archivo [`docs/proceso/HELA_Guia_Desarrollo_y_Contribucion_v1.0.md`](docs/proceso/HELA_Guia_Desarrollo_y_Contribucion_v1.0.md).
- **Equipo Nexo (Semana 10, 2026-II).** *HELA — Estándar de construcción del equipo*, versión 1.1. Archivo [`docs/proceso/HELA_S10_Estandar_Construccion_v1.1.md`](docs/proceso/HELA_S10_Estandar_Construccion_v1.1.md).
- **UNJBG, Ingeniería de Software I (Semana 11, 2026-II).** *De la costumbre a la política: guía de contribución y repositorio bajo desarrollo basado en tronco*. [Guía práctica oficial](https://docs.google.com/document/d/1wqKGlSxW_t4iY94K_5qtzOoElx44WtaLXT2oPlEYQUc/edit).
- **UNJBG, Ingeniería de Software I (Semana 11, 2026-II).** *Guía de referencia rápida: gestión de versiones y desarrollo basado en tronco*. [Documento de referencia](https://docs.google.com/document/d/1trxCKtJ2_ICfVIYy6O-ix6boJwCVRb60-6bId4W5Qqs/edit).

### Bibliografía técnica

- Chacon, S., & Straub, B. (2014). *Pro Git* (2.ª ed.). Apress.
- Forsgren, N., Humble, J., & Kim, G. (2018). *Accelerate: The Science of Lean Software and DevOps*. IT Revolution Press.
- IEEE Computer Society. (2024). *Guide to the Software Engineering Body of Knowledge (SWEBOK Guide)*, versión 4.0.
- Sommerville, I. (2016). *Software Engineering* (10.ª ed.). Pearson.

### Vigencia y actualización

La guía entra en vigor cuando el Equipo Nexo la aprueba y el PR correspondiente queda integrado en `develop`. **Oscar coordina la aprobación con los cuatro integrantes; Alex conserva la versión publicada en el repositorio; Elvis registra la fecha de aprobación y las actualizaciones.** Toda modificación posterior debe indicar qué política cambia, su motivo y su efecto, y se integra mediante un nuevo PR revisado.

El número de versión y la fecha de última actualización se modifican en el mismo PR que actualice esta guía. La fecha de aprobación se consigna cuando exista evidencia de aprobación; mientras tanto permanece como pendiente. Las decisiones previas y el historial ya publicado se preservan.

## 13. Política de pruebas del núcleo (S12)

- **Marco y ejecución.** Se utiliza `node:test` con `node:assert/strict`. `npm test` ejecuta la suite completa; `npm run test:unit` ejecuta las pruebas unitarias aisladas del núcleo. Las pruebas residen en `test/`. Las pruebas HTTP existentes se conservan como integración y utilizan un servidor local efímero.
- **Cobertura.** `npm run test:coverage` utiliza la cobertura experimental nativa de Node/V8 y filtra `src/backend/modulos/**/*.js`. El entorno de referencia es Node.js 24.11.1. Se informa cobertura de líneas, ramas y funciones por archivo; estas métricas no se presentan como cobertura de condiciones ni de sentencias. Se verifica el inventario del núcleo: los archivos nunca cargados pueden faltar en la salida de esta versión y deben declararse sin medición, no como cubiertos.
- **Código nuevo y existente.** Cada cambio de lógica del núcleo comienza con una prueba que falla, seguida de la solución mínima y revisión de refactorización. Antes de modificar código existente se escriben pruebas de caracterización; si pasan desde el inicio se conservan, pero no cuentan como ciclos TDD. El registro contiene prueba, fallo observado, estrategia, refactorización y commit.
- **Aislamiento.** Cada prueba unitaria prepara sus datos e instancias; no depende del orden, de la red ni de una base de datos real. Se usan repositorios simulados cuando se verifica el servicio.
- **Criterio del módulo.** Carta QR se clasifica de riesgo medio por validar pedidos y sus opciones. Se adopta un objetivo de al menos 80 % de ramas por archivo del núcleo para la Semana 17, complementado con casos límite y mutación. Los módulos todavía no implementados no reciben porcentajes estimados.
- **Integración limpia.** Antes de integrar, el integrador ejecuta `npm test` sobre el contenido final del PR y registra comando, versión de Node, commit, fecha y salida completa. Todas las pruebas deben pasar; está prohibido comentar, saltar o eliminar pruebas para obtener verde. Se conserva la aprobación de otro integrante y se renueva si cambia el contenido.
- **Inserción de defectos.** El ensayo cambia temporalmente una regla, ejecuta las pruebas y registra la detección. El defecto se restaura antes del commit y se vuelve a ejecutar la suite. Un mutante no detectado requiere una nueva prueba.
- **Verificación.** El autor registra las ejecuciones y la cobertura; el revisor contrasta aserciones, aislamiento, mensajes de fallo y trazabilidad; Alex o el integrador designado comprueba la suite y aprobación antes del merge. Cada integrante conserva sus propios ciclos y su ensayo de defecto.

Fundamento: guía práctica y referencia rápida S12 (apartados 7 a 12); Beck (2002, caps. 17, 27 y 32); Flores y Vazquez (2012, tablas 2 y 3); SWEBOK v4.0 (KA 5, §§ 3.2.1 y 4). Herramienta: [documentación de Node.js](https://nodejs.org/download/release/v24.11.1/docs/api/test.html#collecting-code-coverage). Los resultados de la rama y los del tronco se registran por separado.

## 14. Configuración y secretos (S14, factor III)

La plantilla `.env.example` declara las variables de despliegue y ejemplos inofensivos. La aplicación lee variables independientes de `process.env`; el archivo de plantilla no se carga automáticamente. Los archivos `.env` y `.env.*` locales se excluyen de Git, salvo `.env.example`.

Los valores obligatorios se validan antes de arrancar. Un error de configuración identifica la variable, nunca imprime su valor. No se incorporan secretos al código, imagen, argumentos de construcción o logs. Si aparece una credencial expuesta, se revoca o rota en el servicio emisor; retirarla del archivo no basta. El autor registra la actuación sin copiar el secreto y el revisor comprueba plantilla, exclusiones y diferencias antes de integrar.

Fuente: Wiggins (2017), factor III; guía S14, política de configuración y secretos.

## 15. Estado, eventos y errores (S14)

Los pedidos de producción se guardan en MySQL, identificado por `MYSQL_URL`. El adaptador en memoria pertenece exclusivamente a las pruebas. El esquema se prepara con `npm run db:migrate`, como proceso administrativo separado, usando la misma versión que la API.

Los eventos operativos se escriben como JSON en stdout o stderr, mediante `eventos.js`. No se crean archivos de logs. Los registros admiten fecha, nivel, evento, código y puerto; excluyen cuerpos HTTP, credenciales, cadenas de conexión y detalles SQL. El entorno captura y conserva estos flujos.

Un fallo se propaga con contexto; no se convierte en una respuesta de éxito ni se oculta con un catch vacío. El límite HTTP registra el evento y devuelve una respuesta genérica ante errores inesperados. Los errores de arranque y migración terminan con código distinto de cero. SIGTERM y SIGINT detienen la escucha, esperan solicitudes en curso y cierran el pool; el cierre forzado queda limitado a diez segundos.

El autor prueba el camino de error y el revisor comprueba el resultado observable y los registros. Fuentes: Wiggins (2017), factores IV, VI, IX y XI; Martin (2008), cap. 7; SWEBOK v4.0, KA 4, § 4.5; guía S14.

## 16. Integración continua y contrato (S15)

El flujo `.github/workflows/ci.yml` se ejecuta ante pull requests hacia develop y main y pushes a esas ramas. El trabajo `build-and-test` obtiene una copia limpia, instala mediante `npm ci`, comprueba la sintaxis, ejecuta la suite completa, valida OpenAPI, ejecuta las pruebas HTTP de contrato y construye la imagen. No publica imágenes, no despliega ni usa secretos de destino. Su límite de ejecución es diez minutos.

Las pruebas leen el contrato vigente y comprueban código HTTP, esquema del cuerpo y, aparte, propiedades no declaradas en las respuestas de éxito. La matriz contiene una fila por operación, códigos cubiertos, pruebas y commit o motivo de su estado. Las operaciones sin implementación se mantienen identificadas; no se presentan como validadas.

Todo cambio del contrato requiere un PR propio, decisión de la custodia e incremento de info.version. El contrato heredado se conserva como línea base. No se modifica únicamente para que el código existente pase las pruebas; una diferencia se resuelve en el código o se justifica como decisión de interfaz.

Antes de integrar se comprueba `build-and-test` en verde sobre el contenido final y la revisión de otro integrante. La administración del repositorio configura ese check como obligatorio en develop. Si los permisos o el plan lo impiden, se aplica la contingencia S15: registrar la limitación y comprobar el verde manualmente en cada integración.

Quien integra la última línea base atiende un tronco rojo de inmediato; el equipo fija un objetivo de primera atención dentro de una hora de detectarlo y detiene nuevas integraciones hasta recuperar el verde. Una prueba inestable se investiga y registra con responsable y fecha; no se desactiva en silencio.

El autor conserva salidas y trazabilidad; la custodia revisa decisiones de interfaz; el revisor contrasta cada requisito y el integrador verifica checks y aprobación. Fuente: guía S15, apartados 5 a 12; SWEBOK v4.0, KA 4 § 4.1; Forsgren et al. (2018), caps. 4 y 7.

## 17. Entrega verificable y reversión (S16)

La entrega normal se ejecuta exclusivamente en el pipeline tras un push integrado en `develop`. Los pull requests validan código, contrato, cobertura y calidad; no publican ni despliegan. La construcción produce una sola imagen, identificada por el SHA completo y comprobada con MySQL y HTTP. Publicación y destino reciben ese mismo artefacto, verifican su identidad y descargan por digest; no reconstruyen.

El destino del curso es el entorno efímero de verificación de GitHub Actions, conforme a la contingencia de la guía S16. No representa un servicio alojado permanente. El flujo registra commit, image ID, digest, ejecución, timestamps y resultado de la prueba de humo. Solo el job de publicación dispone de `packages: write`; los demás reciben permisos de lectura necesarios. Las acciones se fijan por SHA, las dependencias por lockfile y los valores de credenciales quedan fuera de informes y artefactos. `GITHUB_TOKEN` es temporal; no se requieren secretos externos del destino.

La reversión se tramita por un PR con `git revert` de un cambio compatible y vuelve a ejecutar el pipeline completo. Se registran las referencias antes y después y el intervalo hasta smoke verde. El ensayo usa un cambio inocuo sin migración de esquema; no cuenta como incidente ni como fallo de cambio. Ante una migración incompatible, se detiene la entrega y se define una compensación compatible antes de revertir.

El reporte conserva todas las filas y el orden de la matriz heredada, separa conformidad funcional y física y enlaza el commit auditado y su ejecución. Una prueba parcial no certifica un requisito completo. Las métricas indican herramienta, criterio, ventana y muestra; la ausencia de incidentes no se convierte en un tiempo de recuperación de cero. La etiqueta de entrega identifica el corte verificado y no acredita por sí sola la implementación de todo el sistema.

# HELA — Doce factores e imagen publicada

Equipo Nexo · Ingeniería de Software I · UNJBG

## Resultado

Imagen del núcleo CU-06 construida desde `develop`, commit **64f75de238ce1cbd31e6c633a6190cad07f0524b**, y publicada en GHCR:

```text
ghcr.io/alex-jeanpier-chata/is-2026-nexo/hela-api:64f75de238ce1cbd31e6c633a6190cad07f0524b
```

Digest inmutable:

```text
sha256:083fd81f95c6fcae7efc38e87275522533b5669e3eacc7ac94b232436c1afdb0
```

[Ejecución 48923743225](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo/actions/runs/48923743225): exitosa. La suite remota aprobó **70 pruebas**, sin fallos ni omisiones, en **426,685308 ms**. La misma imagen respondió HTTP 201 con dos configuraciones, conservó un pedido tras reiniciar una instancia y permitió leerlo desde otra. La consulta anónima del manifiesto de la etiqueta completa devolvió **HTTP 200**.

## Construcción y entorno

La imagen usa `node:24.11.1-bookworm-slim`, `npm ci --omit=dev` y el usuario `node`. Se copian únicamente manifiestos, código de producción y la migración. `.dockerignore` excluye el resto del contexto. Tamaño local registrado por Docker: **232178871 bytes**; usuario efectivo declarado: `node`.

La construcción se ejecutó en Ubuntu 24.04 de GitHub Actions. Se autorizó expresamente esta excepción a la ejecución local de S14 por ausencia de Docker y WSL en el equipo. La rama técnica inicia una ejecución puntual y descarga exclusivamente `develop`; la etiqueta usa el SHA real del código descargado. No hay despliegue alojado ni disparadores de integración continua sobre los PR o pushes del tronco. El workflow manual estable permanece en `.github/workflows/s14-imagen.yml`.

## Lista de verificación

| Factor | Estado y alcance | Evidencia | Commit del tronco |
|---|---|---|---|
| I. Código base | Cumplido para CU-06 | Un repositorio y una imagen identificada por el commit; dos instancias de la misma construcción. | `64f75de` |
| II. Dependencias | Cumplido | package.json y package-lock.json; instalación limpia en la construcción. Base Node versionada. Auditoría npm de producción: cero vulnerabilidades reportadas. | `64f75de` |
| III. Configuración | Cumplido | PORT, PEDIDO_TEMPORAL_VIGENCIA_MINUTOS y MYSQL_URL inyectados; plantilla versionada y validación antes del arranque. | `1729c29`, `5b4b1e0` |
| IV. Servicios de respaldo | Cumplido para pedidos temporales | MySQL por URI, pool y consultas parametrizadas; base externa a los procesos de API. | `5b4b1e0` |
| V. Construcción, lanzamiento y ejecución | Cumplido | Una construcción, dos ejecuciones configuradas y publicación por SHA/digest. La ejecución no reconstruye. | `64f75de` |
| VI. Procesos | Cumplido para CU-06 | Estado en MySQL; pedido conservado tras reinicio y leído desde la segunda instancia. El Map se usa solo en pruebas. | `5b4b1e0` |
| VII. Puertos | Cumplido | Escucha en 0.0.0.0; pruebas con PORT 3000 y 8080. | `1729c29`, `5b4b1e0` |
| VIII. Concurrencia | Verificada en dos instancias | Dos procesos atienden con la misma base sin afinidad de sesión. No se evalúa carga ni escalado de infraestructura. | `64f75de` |
| IX. Desechabilidad | Cumplido en la prueba | Arranque con comprobación de MySQL; SIGTERM, cierre HTTP y pool. Salida 0 y evento apagado_completado; reinicio operativo. | `a3c9894` |
| X. Paridad | Verificada en dev/QA del ensayo | Misma imagen, adaptador y MySQL 8.4.7; cambian puerto y vigencia. No representa un entorno de producción alojado. | `64f75de` |
| XI. Eventos | Cumplido | JSON a stdout/stderr con esquema acotado; sin archivos de logs dentro de la imagen ni valores de conexión. | `a3c9894` |
| XII. Administración | Cumplido para el esquema de CU-06 | node scripts/migrar.js se ejecuta una vez con la misma imagen y configuración externa. | `5b4b1e0`, `64f75de` |

Las filas describen el núcleo implementado y el ensayo de dos instancias; no extienden las conclusiones a módulos todavía fuera de ese alcance.

## Configuración y estado

| Variable | Uso | Secreto | Ejemplo |
|---|---|---|---|
| PORT | Puerto de escucha; entero de 1 a 65535 | No | 3000 / 8080 |
| PEDIDO_TEMPORAL_VIGENCIA_MINUTOS | Vigencia técnica; entero positivo | No | 1 / 3 |
| MYSQL_URL | Identificador de MySQL y credenciales | Sí | Se inyecta; plantilla vacía |

El issue #6 conserva la decisión funcional sobre la vigencia; los valores del ensayo no fijan una política de negocio. El único punto de estado de negocio inventariado era el Map de pedidos. La producción usa `repositorio-mysql.js`; el adaptador en memoria reside en `test/soporte` y no se copia a la imagen.

Los datos viven en el servicio de respaldo. La persistencia de ese servicio requiere el almacenamiento administrado por su operador; el reinicio de la API no modifica ni elimina la base.

## Humo y errores

| Comprobación | Resultado | Fuente |
|---|---|---|
| Dev: PORT 3000, vigencia 1 | HTTP 201; pedido PENDIENTE | respuesta-3000.json |
| QA: PORT 8080, vigencia 3 | HTTP 201; vencimiento aproximadamente dos minutos posterior | respuesta-8080.json |
| Reinicio de dev | Salida 0, apagado_completado y nueva respuesta HTTP 201 | dev.log y humo.txt |
| Lectura desde QA | Pedido creado en dev conservado en MySQL | humo.txt |
| Logs | Eventos JSON de esquema, arranque y cierre | dev.log y qa.log |
| Contenido | Sin .git, test o .env; proceso sin UID 0 | verificar-imagen.sh |

Los fallos de escritura se propagan con contexto y la respuesta se confirma después de persistir. El límite HTTP devuelve un error genérico ante fallos inesperados; no expone SQL ni cadenas de conexión. Los fallos de arranque o migración terminan con código distinto de cero. Las pruebas unitarias verifican estos caminos con repositorios y flujos simulados.

El handler de infraestructura utiliza HTTP 500, comportamiento técnico del servidor, y una respuesta genérica. El contrato heredado de CU-06 declara 201, 400, 404, 409 y 422; la conformidad de las respuestas de infraestructura se revisa en S15 sin alterar el contrato para acomodarlo al código.

## Recuento y trazabilidad

- Configuración: tres variables inventariadas y tres leídas del entorno.
- Secretos: cero coincidencias de patrones de tokens y claves privadas en los 90 commits examinados. Este análisis acotado no equivale a una garantía sobre todos los formatos. Las credenciales efímeras del ensayo se generan en el ejecutor y desaparecen con su base temporal; no se incorporan a la evidencia versionada.
- Estado: un punto inventariado y externalizado a MySQL.
- Factores: doce filas con evidencia y commits; III, VI y XI implementados en cambios separados.
- PR técnicos integrados: #54 (III, 63/63), #55 (VI, 67/67), #56 (XI, 70/70) y #57 (imagen, 70/70). La ejecución remota final confirma 70/70 sobre el commit publicado.

Tarea: [#53](https://github.com/Alex-Jeanpier-Chata/is-2026-nexo/issues/53). La integración a main se gestiona mediante el PR #58 sujeto a la protección de esa rama.

Para ejecutar en otra máquina se requiere Docker, una instancia MySQL accesible, las tres variables de entorno y la preparación del esquema con la misma imagen. El código y la imagen no contienen una contraseña de despliegue. Reiniciar la API conserva los pedidos almacenados en MySQL: esta es la respuesta comprobada a la pregunta desafiante de S14.

## Evidencias y referencias

Las salidas se conservan en [evidencias](evidencias/): suite, dos respuestas HTTP, logs JSON, humo, tamaño, digest y publicación. Las marcas internas de enmascarado no forman parte de esas salidas versionadas.

- [Práctica oficial S14](https://docs.google.com/document/d/1e4as8mbbv8L7U5MMxuykGh6mLRxKfJeT0lsF6V4puTI/edit).
- [Referencia rápida S14](https://docs.google.com/document/d/1eBz58H9aAoh7xkytBPCI06eRC6EuCLd35DuEn3A3s_I/edit).
- Wiggins (2017), The Twelve-Factor App; Martin (2008), cap. 7; SWEBOK v4.0, KA 4 § 4.5 y KA 6 § 3.2.

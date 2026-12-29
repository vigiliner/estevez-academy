# Plan: manuales de Vigiliner con capturas de producción

Aprobado el 2026-12-17. Se hace igual que Odoo (ver `guia-manual-por-modulo.md`): contenido verificado contra producción, capturas de producción en solo lectura y con enmascarado, y el mismo diseño de manual.

## Por qué

La documentación de Vigiliner de la Academy describe una versión anterior y usa capturas JPG viejas. Hoy Vigiliner en producción tiene:

- un selector de módulos: Monitoreo, Taller Mecánico, Trámites Vehiculares y Combustible;
- un menú Gestión para el Super Admin;
- pantallas nuevas: Perfiles de acceso, Bitácora, Desconexiones, Bitácora GPS y Marcas y modelos;
- el rol Consulta (`viewer`);
- la página pública `/reportar`, desde la que el conductor reporta una falla.

## Estructura: familia "Vigiliner", un manual por módulo

| Módulo                             | Contenido                                                                                                             | Roles                                          |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| 1. Monitoreo (piloto)              | Dashboard, mapa, unidades, conductores, geocercas, incidencias, alertas, reportes                                     | Admin de empresa, Monitorista, Consulta        |
| 2. Taller Mecánico                 | Reporte de falla → orden de trabajo → requisición → aprobación, mantenimientos, refacciones, proveedores, dashboard   | Conductor (página pública), Monitorista, Admin |
| 3. Trámites Vehiculares            | Vencimientos, registro, licencias, tipos de trámite, dashboard                                                        | Admin de empresa                               |
| 4. Combustible                     | Cargas, kilometraje, real vs. esperado, tarjetas, controles, estándares                                               | Admin de empresa                               |
| 5. Administración de la plataforma | Empresas, usuarios, perfiles de acceso, GPS, teléfonos, bitácora GPS, historial de comandos, desconexiones, catálogos | Super Administrador                            |

El enfoque es funcional: cómo se usa, paso a paso, por rol. La app móvil queda fuera por ahora.

## Fuentes de verdad

1. El código de producción: repo `new-vigiliner`, rama `origin/main`. Cada push a `main` despliega.
2. Las specs de cada módulo: `docs/specs/*.md` del mismo repo, por ejemplo `taller-overview.md`, `tramites-overview.md` y `combustible.md`.
3. Lo que se ve en pantalla en producción.

El manual solo afirma lo que coincide. Las dudas van a la revisión final con el responsable de operación. No se usa MCP ni se toca la base de datos, y el repo de Vigiliner solo se lee.

## Capturas (`--app vigiliner`)

```bash
VIGILINER_URL=https://<vigiliner> node scripts/capture/capture.mjs --app vigiliner --explore --keep-session
```

- **Guard** (`scripts/capture/vigiliner/guard.mjs`):
  - Bloquea toda escritura en Supabase: tablas, funciones de escritura y archivos.
  - Bloquea **todas** las Edge Functions.
  - Bloquea todo POST a la app, incluido `/api/commands/send`, el comando remoto al GPS.
  - Solo pasan las funciones de lectura de `READ_RPCS`, revisadas una por una en las migraciones (STABLE o IMMUTABLE).
  - El `sweep` de comandos que la pantalla pide sola se bloquea sin descartar la captura.
- **Enmascarado** (`scripts/capture/vigiliner/collect.mjs`): en la página se leen empresas, proyectos, unidades (número económico, placa, VIN, motor), GPS (IMEI), SIM (ICCID, línea), conductores, usuarios, tarjetas de combustible, licencias, proveedores y geocercas. Cada valor se cambia por uno ficticio del mismo tipo, y la verificación final descarta la captura si queda alguno.
- **Mapa:** las posiciones reales de los vehículos de un cliente no se publican nítidas. Se desenfoca (`blur: MAP`) o se usa una empresa de prueba.
- **Tema claro**, como las capturas de Odoo y el papel.

## Hallazgos del 2026-12-21 (cambian la preparación)

Producción cambió desde que se escribió el guard (el 2026-12-17). Revisado contra `origin/main` (`6243e02`):

1. **El reporte de velocidad y detención no se puede capturar tal cual.** Sus datos llegan de la Edge Function `unit-speed-report`, y el guard bloquea todas. No se abre una excepción: el capturador responde con un recorrido **ficticio**, como se hizo con los tableros de Odoo.
2. **Direcciones y coordenadas.** Desde hoy «Detalle de paradas» muestra la dirección de cada parada. El enmascarado todavía no cubre direcciones ni coordenadas en texto: hay que agregarlo, con su prueba, antes de capturar.
3. **El panel de empresa (`/app`) no abre con un Super Admin**, que es enviado a `/super`. Los manuales por rol necesitan un usuario de cada rol: Admin de empresa, Monitorista y Consulta.

4. **Las pantallas por rol ya no necesitan otros usuarios.** Vigiliner pregunta el rol al abrir; el capturador cambia esa respuesta solo en su navegador (`role` en `shots.mjs`). El menú y los botones son los reales de cada rol, pero los datos no pasan por sus permisos: en la revisión final, alguien con cada rol confirma que ve lo mismo.

## Preguntas para el responsable de operación

1. **Alertas:** la pantalla existe, pero en el código no se encontró nada que las genere. ¿Se usan hoy? Mientras no se confirme, el manual no las describe como una función activa.
2. **Geocercas y Monitorista:** el código le deja crear y editar geocercas, aunque un comentario del menú dice «solo lectura». ¿Cuál es la regla correcta?

3. **Kilometraje del Dashboard:** «Km hoy (est.)» se calcula con la velocidad promedio del momento, no con los kilómetros recorridos. El manual lo dice como estimación. ¿Se quiere conservar así?
4. **Unidades «Asignado» sin conductor:** en producción hay unidades con ese estatus y sin asignación vigente, aunque la regla actual lo impide. ¿Son registros anteriores a la regla?
5. **Licencias con «Tipo C» como número:** hay conductores con el tipo capturado en el campo del número. ¿Se corrigen en el ERP?
6. **Consulta y los trámites:** su menú no tiene ningún camino a la ficha de una unidad, así que el manual dice que no entra a los trámites. ¿Es lo que se quiere?
7. **Avisos de vencimiento:** en el código no hay ningún aviso automático cuando un trámite o una licencia está por vencer; hay que abrir Vencimientos. El manual lo dice así. ¿Está previsto agregarlo?
8. **Periodo inicial de Combustible:** Real vs. esperado abre en «Hoy» y ahí mismo avisa que menos de 7 días no sirve para comparar. ¿Conviene que abra en «7 días»?
9. **Empresa suspendida:** en el código, «Suspender» solo cambia una etiqueta: sus usuarios siguen entrando y sus unidades reportando. El manual lo advierte. ¿Debería cortar el acceso?
10. **Comandos enviados desde otra cuenta:** con «Entrar como este usuario», el historial de comandos muestra al dueño de la cuenta y no a quien entró. ¿Se quiere mostrar a los dos?

## Hallazgos del 2026-12-22

- El enmascarado no cubría los **perfiles de acceso** (llevan nombres de clientes) ni los nombres de personas en asignaciones, entregas de GPS, cargas de combustible y tareas de taller. Ya se cubren, con prueba. Al agregar un módulo, se revisan todas las columnas de texto libre de sus tablas.
- Producción sumó dos pantallas para el Super Admin: **SMS a GPS** (menú Gestión) y **Entrar como este usuario**. Van en el módulo 5. La segunda no se usa nunca con usuarios reales al capturar.
- El panel de detalle de una unidad en el mapa solo se abre con un clic en la unidad, que la regla de producción no permite. Lo recrea el mapa de práctica.

## Cambios del 2026-12-29

Vigiliner cambió entre el 22 y el 28 de diciembre. Revisado contra `origin/main` (`21f240f`):

- **Acciones remotas:** el GPS puede confirmar todas las órdenes, no solo las del motor. En los GV55W y GV55N la alarma también desbloquea el motor. Corregido en el manual y en la práctica.
- **Velocidad y detención:** ya no tiene «Generar reporte»; se actualiza sola. Historial de comandos lo conserva.
- **Geocercas:** el mapa muestra las unidades, con un botón para ocultarlas.
- **SMS a GPS:** se puede reenviar un mensaje del historial.
- Los formularios que abren con un botón (odómetro, importar cargas, nueva orden) siguen sin captura: la regla de producción no permite ese clic.

## Pantallas por módulo

| Módulo                          | Pantallas | Cuáles                                                                                                                                                                                                    |
| ------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Monitoreo                    | 12        | Dashboard, mapa, unidades, detalle de unidad, conductores internos y externos, usuarios, perfiles de acceso, geocercas, incidencias, velocidad y detención, bitácora                                      |
| 2. Taller Mecánico              | 11        | Dashboard, reportes, órdenes, detalle de orden, requisiciones, mantenimientos, refacciones, servicios, proveedores, unidades, página pública `/reportar`                                                  |
| 3. Trámites Vehiculares         | 6         | Dashboard, registro, vencimientos, licencias, tipos de trámite, unidades                                                                                                                                  |
| 4. Combustible                  | 7         | Dashboard, cargas, kilometraje, real vs. esperado, tarjetas, controles, estándares                                                                                                                        |
| 5. Administración de plataforma | 13        | Empresas, usuarios, perfiles de acceso, dispositivos GPS, teléfonos, SMS a GPS, bitácora GPS, historial de comandos, desconexiones, tipos de unidad, condiciones de unidad, modelos GPS, marcas y modelos |

## Efecto wow (aprobado el 2026-12-21)

Todo con datos ficticios, sin conexión a Vigiliner, accesible con teclado y quieto si el lector pide menos movimiento.

1. **Portada viva de la familia.** Un mapa ilustrado con vehículos en movimiento; cada módulo es un punto del recorrido y al elegirlo se abre su manual. Etapa 1.
2. **«La historia de una unidad».** Una misma unidad ficticia cruza los cinco módulos: sale a ruta, falla, el conductor la reporta, el taller la repara, se renueva su trámite, carga combustible y vuelve a ruta. Es el equivalente del recorrido del colaborador de Odoo. Se arma en la Etapa 1 y crece con cada módulo.
3. **Mapa de práctica.** Una réplica pequeña del mapa: el lector elige una unidad, lee su estado y practica los pasos de una acción remota sin tocar un vehículo real. Etapa 1, después de las capturas.

## Etapas

Cada módulo sigue el mismo ciclo que Odoo: explorar → verificar contra el código → capturar → revisar imagen por imagen → escribir por rol → pruebas y SonarQube → commit.

0. **Preparación.**
   - [x] Rama, capturador para dos apps, guard, enmascarado y pruebas.
   - [x] Rama subida a GitHub (2026-12-21).
   - [x] Enmascarar direcciones y coordenadas.
   - [x] Recorrido ficticio para el reporte de velocidad y detención.
   - [x] Volver a revisar `READ_RPCS` contra las migraciones nuevas.
   - [x] SonarQube.
   - [x] Corrida de prueba de una pantalla en producción (`/super/settings/unit-types`).
1. **Piloto Monitoreo.** Se revisa con el usuario antes de seguir.
   - [x] Vigiliner como familia, con los colores de cada familia en un solo lugar (`data-family`).
   - [x] Portada viva con «La historia de una unidad» (`fleet-story`).
   - [x] Capa de demostración para las capturas: flota, mapa y roles (`scripts/capture/vigiliner/demo.mjs`).
   - [x] Reescribir Monitoreo por rol contra producción, con 16 capturas finales (2026-12-22).
   - [x] Mapa de práctica (`shared/ui/fleet-practice`): un turno de seis momentos (05:40 a 06:41) en el paso «Acciones remotas», con una ciudad animada en canvas. Cada módulo siguiente lleva su propia práctica, con la tarea más delicada de ese módulo.
   - [x] Revisión del piloto con el usuario (2026-12-22).
2. Taller Mecánico.
   - [x] Taller ficticio para las capturas: `scripts/capture/vigiliner/demo-taller.mjs`. Casi todo en este módulo es texto libre, así que sus tablas nunca se piden a producción.
   - [x] 13 capturas, manual por rol (Conductor, Monitorista, Admin de empresa) y práctica «los frenos de la EJ-101» (`shared/ui/workshop-practice`).
   - [x] Revisión con el usuario, imagen por imagen (2026-12-22).
3. Trámites Vehiculares.
   - [x] Trámites ficticios para las capturas: `scripts/capture/vigiliner/demo-tramites.mjs`.
   - [x] 8 capturas, manual por rol (Monitorista, Admin de empresa) y práctica «que la EJ-101 no se quede sin seguro» (`shared/ui/policy-practice`).
   - [x] Revisión con el usuario, imagen por imagen (2026-12-28).
   - [x] La unidad del manual es siempre la EJ-101 en las capturas: `collect.mjs` lee la lista en orden fijo y le da el primer número.
4. Combustible.
   - [x] Cargas, tarjetas y lecturas ficticias para las capturas: `scripts/capture/vigiliner/demo-combustible.mjs`.
   - [x] Capturas finales (9) por rol, sin bloqueos del guard.
   - [x] Manual por rol (Monitorista y Admin de empresa) contra el código de producción del 2026-12-28.
   - [x] Práctica de los litros que no cuadran (`shared/ui/fuel-practice`).
   - [x] Revisión con el usuario, imagen por imagen (2026-12-28).
5. Administración de la plataforma.
   - [x] Inventario ficticio para las capturas (empresas, GPS, líneas, entregas, comandos y desconexiones): `scripts/capture/vigiliner/demo-administracion.mjs`, solo con `platform: true`.
   - [x] 11 capturas finales, sin bloqueos del guard que las afecten. SMS a GPS y «Entrar como este usuario» van sin imagen: solo se ven tras una acción.
   - [x] Manual del Super Administrador contra el código de producción del 2026-12-28.
   - [x] Práctica «las luces del patio» (`shared/ui/access-practice`).
   - [x] Revisión con el usuario, imagen por imagen (2026-12-28).
6. **QA final.**
   - [x] Pruebas, build, SonarQube en 0 avisos, axe, desbordes, enlaces e imágenes de todas las páginas de Vigiliner (2026-12-28).
   - [x] Se quitaron las 43 imágenes de la versión anterior (`manual/` y `technical/`).
   - [ ] Revisión con el responsable de operación: las preguntas de este plan.
   - [ ] Un solo PR a `main`.
   - [ ] Cerrar la sesión del capturador (`--logout`).

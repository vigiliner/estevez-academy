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

## Etapas

0. **Preparación.** Rama `feature/academy-vigiliner`, capturador para dos apps, guard, enmascarado y pruebas, y una corrida de prueba de una pantalla.
1. **Piloto Monitoreo.** Convierte Vigiliner en familia y reescribe su contenido con capturas.
2. Taller Mecánico.
3. Trámites Vehiculares.
4. Combustible.
5. Administración de la plataforma.
6. **QA final.** Build, pruebas, SonarQube, axe, desbordes y enlaces; se borran las JPG viejas y se abre un solo PR.

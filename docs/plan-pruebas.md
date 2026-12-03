# Plan de pruebas antes del Pull Request a `main`

Alcance: lo que lleva la rama `feature/academy-contenido-produccion`:

- **Etapa 0:** base técnica: tablas, imágenes 2x y capturador.
- **Etapa 1:** manual de **Tiempo personal**, con capturas de producción.
- **Ajuste menor en Empleados:** 2 pasos que apuntaban a Tiempo personal.

Nada se sube a `main` sin pasar todo esto. Al final se abre un Pull Request para revisión.

Las pruebas van **en este orden**: primero lo que más daño haría si falla, por ejemplo un dato personal publicado. Si una prueba falla, se corrige y se repite desde esa prueba.

| #   | Prueba                                         | Quién                        | Cómo                                                                                                                 | Criterio de aprobado                                                                                                                                                                                            |
| --- | ---------------------------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Datos personales en imágenes**               | Tú (y RH si quieres)         | Revisar la hoja de contacto `revision-tiempo-personal.jpg` imagen por imagen                                         | Ningún nombre, foto, folio, RFC, CURP, NSS, número de empleado ni correo real                                                                                                                                   |
| 2   | **Datos sensibles en el código**               | Automático                   | Buscar en todo lo que va al repo: URL de producción, tokens, correos, contraseñas, archivos de sesión y maestros PNG | 0 coincidencias                                                                                                                                                                                                 |
| 3   | **Regla de solo lectura en producción**        | Automático                   | Pruebas del guard + revisión de que el capturador solo hace clic en pestañas                                         | Guard 100 % y 0 clics en botones                                                                                                                                                                                |
| 4   | **Exactitud del contenido de Tiempo personal** | RH (Coordinación de Talento) | Leer el manual con la lista de "pendiente por validar" (abajo)                                                       | Cada punto confirmado o corregido                                                                                                                                                                               |
| 5   | **El sitio compila y pasa sus pruebas**        | Automático                   | `npm run build`, `npm test`, `npm run check:images`                                                                  | Todo en verde                                                                                                                                                                                                   |
| 6   | **Navegación y búsqueda**                      | Automático                   | Recorrer todas las páginas de Odoo; buscar términos nuevos (Paternidad, Folio IMSS, Días adelantados)                | Sin errores en consola, cada imagen **visible** (sin la animación de carga encima, en pantalla normal y de alta densidad), 0 peticiones de imágenes con la página en reposo, la búsqueda encuentra los términos |
| 7   | **Diseño en todos los tamaños**                | Automático + tú              | `check-overflow` (5 tamaños, claro y oscuro) y revisar en tu celular                                                 | `problems: []`; tablas legibles en celular                                                                                                                                                                      |
| 8   | **Accesibilidad**                              | Automático                   | axe en las páginas de Tiempo personal                                                                                | 0 violaciones graves                                                                                                                                                                                            |
| 9   | **Rendimiento**                                | Automático                   | Medir cuánto descarga la página del manual en pantalla normal y en retina                                            | ≤ 2.5 MB y que cargue la versión 2x solo en retina                                                                                                                                                              |
| 10  | **Regresión en los demás manuales**            | Automático                   | Empleados, Reclutamiento, Asistencia y Vigiliner cargan igual que antes                                              | Sin errores y sin imágenes rotas                                                                                                                                                                                |

## Lista para RH (prueba 4): pendientes por validar

Estos puntos **no se publican en el manual** hasta que RH los confirme: el manual solo afirma lo que ya está confirmado en producción o en el código. Cuando RH responda, la respuesta se agrega al manual como contenido definitivo.

1. ¿Para qué se usan hoy "Permiso con goce de sueldo", "Permiso sin goce de sueldo" y "Txt"?
2. ¿Por qué aparece "Incapacidad" como tipo dentro de "Solicitar permiso"? ¿Se debe usar?
3. ¿Se exige siempre el folio IMSS y el certificado para validar una incapacidad?
4. Faltan los días festivos de 2026 en Odoo: ¿quién los carga?
5. ¿Se ocultan los menús "Reportes → Balance" y "Configuración → Planes de acumulación"?
6. Confirmar los correos (asuntos y destinatarios) con uno real enmascarado.
7. Confirmar la tabla de días por antigüedad y el vencimiento de 18 meses.

## Capturas que faltan (no se toman en producción por la regla de solo lectura)

- El selector "¿Qué quieres registrar?" de Nueva solicitud.
- Los correos.
- La actividad del jefe.
- Una solicitud en "Por aprobar RH".
- Imprimir formato y Subir firmado.

Se resolverán en Laboratorio o con un usuario de pruebas ligado a un empleado ficticio.

# Guía para documentar un módulo de Odoo en el Academy

Esta guía resume cómo se hizo **Tiempo personal**, que es el piloto aprobado. Cada módulo siguiente (Empleados con Contratos, Reclutamiento, Asistencia) sigue los mismos pasos y las mismas reglas, para que todos los manuales queden con la misma calidad.

## 1. Reglas que no se negocian

**Producción es de solo lectura**

- En producción solo se navega por **menús, pestañas y URLs**, y los registros se abren en modo lectura.
- **Nunca** se hace clic en botones, ni siquiera en los que "solo abren un diálogo" (Nuevo, Solicitar…).
- No se usan toggles como "Expandir todo" ni se quitan filtros.
- No se escribe en campos.
- El capturador lo impone por código: solo permite clics en pestañas. El guard de escrituras es la red de seguridad, no el permiso.

**MCP de Odoo**

- Solo `search_records`, sobre **configuración** (tipos, menús, grupos, campos).
- Nunca `create`, `update`, `delete` ni `analyze_records`. Este último manda datos a una IA externa.

**Datos personales (el repo y el sitio son públicos)**

- Toda captura pasa por el enmascarado y la verificación final: nombres, iniciales, fotos, correos, RFC, CURP, NSS, CLABE, teléfonos, folios IMSS y números de empleado.
- Los PNG maestros quedan **fuera del repo**.
- Antes de cualquier commit, alguien revisa cada imagen; sirve la hoja de contacto.

**Lo que se publica**

- El manual **solo afirma lo confirmado** en producción o en el código.
- Nada de "pendiente por validar" en el manual publicado. Las dudas y las capturas que faltan se agregan a la sección del módulo en `docs/revision-final-rh.md`. RH las revisa **una sola vez, al terminar todos los módulos**, y entonces pasan al manual.
- Los nombres de pantallas, botones, estados y tipos se escriben **exactamente como se ven en Odoo**, con las traducciones de producción.

**Ramas y GitHub**

- Una rama por trabajo y nunca push ni merge a `main`; al final se abre un Pull Request.
- Commit y push solo con el "sube" del responsable.

## 2. Pasos por módulo

1. **Hallazgos.** Leer la configuración del módulo por MCP, solo lectura. Leer el código más reciente en `estevez-odoo-erp/addons/custom` y comparar su versión con la de producción.
2. **Exploración.** `ODOO_URL=… node scripts/capture/capture.mjs --explore --keep-session` (lista `EXPLORE` en `shots.mjs`). Guarda borradores enmascarados y los textos de cada pantalla fuera del repo.
3. **Contenido.** Un archivo por módulo en `src/app/features/products/data/content/`. Plantilla por paso:
   - `summary`;
   - pasos numerados;
   - `fields` (Campo, Qué poner, Obligatorio), confirmados en el código;
   - `callouts`: un `example` con personas ficticias, un `tip` y un `warning` con el mensaje de error exacto;
   - `businessRules`;
   - `tables`: una tabla de estados, con `tone` por fila, y otra comparativa.
   - `role` de cada guía: el nombre corto de un rol de ese manual («Recursos Humanos»), varios unidos con « y » o « / », o «Todos los roles». De ahí sale qué guías ve cada quien; una prueba falla si el nombre no existe en el manual;
   - si el módulo resuelve algo que la gente busca a diario, agregarlo a las tareas del inicio (`features/home/readers.ts`), dicho como lo diría esa persona.
4. **Capturas finales.** Agregarlas a `SHOTS` (`shots.mjs`):
   - con `clip` al área útil: contenido, sección o diálogo, nunca el menú de administrador;
   - con `find` para que el ejemplo se busque dentro del navegador;
   - sin clics, salvo en pestañas.
5. **Medidas y marcadores.**
   - `npm run fix:image-sizes` escribe el ancho y el alto reales.
   - Marcadores con **área** `{ x, y, w, h, label }`: el centro y el tamaño en % de la imagen, medidos sobre la imagen real. Así el recuadro enmarca el botón o texto y el número va pequeño en la esquina, por fuera.
6. **Imágenes que faltan.** Se marcan con `pendingScreenshots: true` y se muestran como un aviso compacto, "Captura en preparación". Se toman en Laboratorio o con un usuario de pruebas, nunca con acciones en producción.
7. **Limpieza.** Borrar las JPG viejas que ya no use ningún manual. Una captura por pantalla: no repetir la misma pantalla en PC y en celular.

### Vigiliner

Mismos pasos y mismas reglas, con `--app vigiliner` y la variable `VIGILINER_URL` (detalle en `plan-vigiliner.md`):

- **Hallazgos:** leer el código y las specs del repo `new-vigiliner`, rama `origin/main`. No hay MCP.
- **Pantallas:** van en `scripts/capture/vigiliner/shots.mjs`.
  - `find` usa `{ table, filter }`: un filtro de Supabase, por ejemplo `deleted_at=is.null`.
  - `storage` fija vistas guardadas en el navegador, para no hacer clic en interruptores.
  - `blur: MAP` desenfoca el mapa.
- **Guard:** `READ_RPCS` en `scripts/capture/vigiliner/guard.mjs` lista las únicas funciones POST permitidas. Antes de agregar una, comprobar en las migraciones que es STABLE o IMMUTABLE.

## 3. Calidad visual (ya resuelta en los componentes compartidos)

Todo esto ya está en `screenshot-frame`, `screenshot-block`, `image-lightbox` y `doc-table`, así que cada módulo nuevo lo hereda:

- Cada captura se muestra como máximo a su tamaño real, centrada: sin efecto zoom.
- Versión 2x para pantallas de alta densidad. Al cambiar de imagen se crea un `<img>` nuevo, así que flechas y miniaturas funcionan con un clic.
- Miniaturas de 80×48. Al elegir una, la captura queda centrada en pantalla con desplazamiento suave.
- **Marcadores:**
  - El texto aparece al pasar el mouse, pegado a su propio recuadro, y se mide para no salirse de la imagen.
  - Al tocar un número de la lista se desplaza hasta ese punto y lo acerca.
  - El acercamiento no corta áreas pegadas a los bordes.
- **Visor de pantalla completa:**
  - Se cierra solo con la X (o con Esc).
  - El texto se ajusta en varias líneas y, en PC, sale centrado.
- **Tablas:** se convierten en tarjetas en el celular.

## 4. Rendimiento (lo que no se debe volver a hacer)

- Nada de animaciones infinitas. La animación de carga se repite 2 veces y se detiene; los marcos pendientes no se animan.
- Nada de crear objetos nuevos en cada render para las entradas de las imágenes. Usar `computed`.
- Nada de manejadores `(scroll)` en plantillas. Procesar el scroll una vez por fotograma y mover las barras con `transform`, no con `width`.
- Medir en reposo con la prueba de la sección 5: 0 recálculos y 0 animaciones activas.

## 5. Verificación antes de pedir el "sube"

1. `npm run build`, `npm test`, `npm run check:images` y `npm run test:capture`.
2. `scripts/check-overflow.mjs`, con el runner del navegador: 5 tamaños, claro y oscuro, resultado `problems: []`.
3. Consola sin errores. Todas las imágenes **visibles**, sin la animación de carga encima, en pantalla 1x y 1.25x.
4. Probar con clics reales:
   - flechas, miniaturas y cerrar el visor;
   - la lista de marcadores;
   - el visor en celular.
5. Medir la página en reposo y durante el scroll.
6. Revisar cada imagen con la hoja de contacto antes del commit.

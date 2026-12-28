import { DocTable, Product } from '../../../../shared/models/product.model';

/**
 * Combustible de Vigiliner, tal como funciona hoy en producción.
 * Fuentes: el código de producción (repo `new-vigiliner`, rama `main`, revisado el 2026-12-28), sus
 * especificaciones y las pantallas reales, capturadas en solo lectura con cargas ficticias
 * (scripts/capture/vigiliner/demo-combustible.mjs).
 */

const VG = 'products/vigiliner/combustible';

const SHOT = {
  dashboard: {
    src: `${VG}/admin/01-dashboard.webp`,
    width: 1360,
    height: 1800,
    alt: 'Dashboard de combustible: gasto del periodo, a dónde se fue el dinero, rendimiento, gasto por día, qué atender y salud de la flota',
    hiDpi: true,
    markers: [
      { x: 50.0, y: 14.3, w: 96.5, h: 11.8, label: 'Cuánto se gastó y qué parte no se explica' },
      {
        x: 82.6,
        y: 44.0,
        w: 31.4,
        h: 21.1,
        label: 'Qué atender: toca un renglón para ir a su lista',
      },
      { x: 50, y: 66.3, w: 31.4, h: 21.7, label: 'Las unidades donde se concentra el exceso' },
      { x: 82.6, y: 66.3, w: 31.4, h: 21.7, label: 'Cargas por revisar' },
    ],
  },
  cargas: {
    src: `${VG}/admin/02-cargas.webp`,
    width: 1360,
    height: 900,
    alt: 'Cargas de combustible con fecha, tarjeta, unidad, conductor, litros, importe, odómetro, estación y alertas',
    hiDpi: true,
    markers: [
      { x: 12.3, y: 12.9, w: 21.2, h: 4.2, label: 'El periodo: al entrar muestra solo hoy' },
      { x: 89.7, y: 12.9, w: 15.6, h: 4.2, label: 'Importar de Efecticard' },
      { x: 34.2, y: 27.9, w: 11.8, h: 3.6, label: 'Deja solo las cargas con algo que revisar' },
      { x: 93.6, y: 66.1, w: 8.2, h: 67, label: 'Las alertas de cada carga' },
    ],
  },
  consumo: {
    src: `${VG}/admin/03-real-vs-esperado.webp`,
    width: 1360,
    height: 900,
    alt: 'Real vs. esperado: gasto real, gasto esperado, exceso, unidades en rojo y la lista de unidades con su rendimiento',
    hiDpi: true,
    markers: [
      { x: 12.3, y: 12.9, w: 21.2, h: 4.2, label: 'Elige «7 días» o «30 días» antes de comparar' },
      { x: 49.6, y: 34.9, w: 95.6, h: 24.3, label: 'El resumen del periodo' },
      { x: 75.9, y: 80.3, w: 9.4, h: 37, label: 'Lo que rindió y, abajo, su estándar' },
      { x: 85.0, y: 80.3, w: 8.8, h: 37, label: 'El dinero que sus kilómetros no explican' },
    ],
  },
  tarjetas: {
    src: `${VG}/admin/04-tarjetas.webp`,
    width: 1360,
    height: 900,
    alt: 'Tarjetas de combustible con su ECO, su usuario, la unidad ligada, el estado de la liga y su uso',
    hiDpi: true,
    markers: [
      { x: 5.1, y: 19.3, w: 8.4, h: 2.4, label: 'Cuántas tarjetas esperan una decisión' },
      { x: 74.3, y: 12.9, w: 14.3, h: 4.2, label: 'Confirmar de una vez las sugeridas' },
      { x: 60.8, y: 67.2, w: 8.6, h: 61, label: 'Cómo se ligó cada tarjeta con su unidad' },
      {
        x: 95.0,
        y: 39.7,
        w: 2.8,
        h: 4.2,
        label: 'Los tres puntos: asignar unidad, quitar liga o cambiar el uso',
      },
    ],
  },
  controles: {
    src: `${VG}/admin/05-controles.webp`,
    width: 1360,
    height: 900,
    alt: 'Controles de Efecticard: lo que tiene cada tarjeta, lo recomendado debajo y qué le falta',
    hiDpi: true,
    markers: [
      { x: 10.9, y: 19.6, w: 20.8, h: 2.4, label: 'Cuántas tarjetas tienen algo apagado' },
      {
        x: 46.4,
        y: 39.0,
        w: 50.4,
        h: 5,
        label: 'Lo que tiene hoy la tarjeta y, abajo, lo recomendado',
      },
      { x: 83.8, y: 37.9, w: 25.6, h: 3.2, label: 'Qué falta' },
    ],
  },
  estandares: {
    src: `${VG}/admin/06-estandares.webp`,
    width: 1360,
    height: 1400,
    alt: 'Estándares de rendimiento por modelo, alias de modelo y configuración con el tope diario por proyecto',
    hiDpi: true,
    markers: [
      { x: 90.9, y: 8.3, w: 13.3, h: 2.8, label: 'Agregar el estándar de un modelo' },
      { x: 49.6, y: 70.0, w: 95.8, h: 15.9, label: 'Otras formas de escribir el mismo modelo' },
      { x: 17.1, y: 87.1, w: 31.6, h: 4.5, label: 'Los minutos que deben pasar entre dos cargas' },
    ],
  },
  kilometraje: {
    src: `${VG}/admin/07-kilometraje.webp`,
    width: 1360,
    height: 900,
    alt: 'Kilometraje: lectura inicial, lectura final y avance de cada unidad en el periodo',
    hiDpi: true,
    markers: [
      {
        x: 91.0,
        y: 12.9,
        w: 13.1,
        h: 4.2,
        label: 'Importar lecturas desde una plantilla de Excel',
      },
      { x: 37.5, y: 22.3, w: 23.1, h: 11.3, label: 'Unidades que no se pueden medir' },
      {
        x: 79.7,
        y: 71.4,
        w: 6.8,
        h: 57,
        label: 'Lo que avanzó. «por GPS»: no había lecturas del tablero',
      },
    ],
  },
  lecturas: {
    src: `${VG}/admin/08-lecturas-de-una-unidad.webp`,
    width: 1360,
    height: 900,
    alt: 'Pestaña Combustible de una unidad: sus lecturas de odómetro con avance, origen y quién capturó',
    hiDpi: true,
    markers: [
      { x: 41.6, y: 29.7, w: 9.5, h: 4.0, label: 'La pestaña «Combustible»' },
      { x: 91.1, y: 37.2, w: 12.8, h: 4.0, label: 'Registrar lectura' },
      { x: 36.2, y: 71.1, w: 8.2, h: 57.5, label: 'De dónde salió cada lectura' },
    ],
  },
  lecturasMonitor: {
    src: `${VG}/monitorista/01-lecturas-de-una-unidad.webp`,
    width: 1440,
    height: 900,
    alt: 'La misma pestaña vista por un Monitorista: las lecturas, sin botón para registrar',
    hiDpi: true,
    markers: [
      { x: 57.3, y: 29.7, w: 8.9, h: 4.0, label: 'La pestaña «Combustible»' },
      { x: 36.7, y: 70.6, w: 6.2, h: 57, label: 'Lo que marcaba el odómetro' },
      { x: 43.9, y: 70.6, w: 6.4, h: 57, label: 'Cuánto avanzó desde la lectura anterior' },
    ],
  },
};

const LIGHTS: DocTable = {
  title: 'El semáforo de cada unidad',
  columns: ['Color', 'Qué significa', 'Qué hacer'],
  rows: [
    {
      cells: [
        'Rojo',
        'Rindió más de 20 % abajo de su mínimo, o cargó y no avanzó.',
        'Revisar sus cargas hoy.',
      ],
      tone: 'danger',
    },
    {
      cells: [
        'Amarillo',
        'Quedó hasta 20 % abajo de su mínimo.',
        'Vigilarla. Puede ser tráfico o falta de servicio.',
      ],
      tone: 'warning',
    },
    { cells: ['Verde', 'Rindió su mínimo o más.', 'Nada.'], tone: 'success' },
    {
      cells: [
        'Gris',
        'No se puede medir: faltan kilómetros, el estándar de su modelo o las cargas.',
        'Completar el dato que falta.',
      ],
      tone: 'neutral',
    },
  ],
};

const ALERTS: DocTable = {
  title: 'Las alertas de una carga',
  columns: ['Alerta', 'Qué vio Vigiliner'],
  rows: [
    {
      cells: [
        'Doble carga',
        'Dos cargas de la misma tarjeta el mismo día, con 10 km o menos entre ellas.',
      ],
      tone: 'danger',
    },
    {
      cells: ['Carga mayor al tanque', 'Más litros de los que caben en el tanque de la unidad.'],
      tone: 'danger',
    },
    {
      cells: ['Más de 2 cargas en el día', 'La tercera carga del día, o una posterior.'],
      tone: 'warning',
    },
    { cells: ['Odómetro no capturado', 'En la bomba quedó en 0.'], tone: 'warning' },
    {
      cells: ['Odómetro inválido', 'Bajó, o subió más de 2,000 km de una vez.'],
      tone: 'warning',
    },
    {
      cells: [
        'Combustible mezclado',
        'La misma tarjeta cargó gasolina y después diésel, o al revés.',
      ],
      tone: 'warning',
    },
    {
      cells: ['Producto incorrecto', 'Cargó un combustible que esa unidad no usa.'],
      tone: 'warning',
    },
  ],
};

const LINKS: DocTable = {
  title: 'La liga de una tarjeta con su unidad',
  columns: ['Liga', 'Qué significa', 'Qué hacer'],
  rows: [
    {
      cells: ['Confirmada', 'La placa o el ECO coinciden con una unidad.', 'Nada.'],
      tone: 'success',
    },
    {
      cells: [
        'Asignada a mano',
        'Alguien eligió la unidad. Una importación no la cambia.',
        'Nada.',
      ],
      tone: 'success',
    },
    {
      cells: [
        'Sugerida',
        'Hay una unidad probable, por su conductor.',
        'Confirmarla o elegir otra.',
      ],
      tone: 'warning',
    },
    {
      cells: ['En revisión', 'Hay más de una unidad posible.', 'Asignar la correcta.'],
      tone: 'warning',
    },
    {
      cells: [
        'En conflicto',
        'La placa dice una unidad y el ECO dice otra.',
        'Revisar la tarjeta y asignar.',
      ],
      tone: 'danger',
    },
    {
      cells: ['Sin unidad', 'No coincide con ninguna.', 'Asignar la unidad, o marcar su uso.'],
      tone: 'neutral',
    },
  ],
};

export const VIGILINER_COMBUSTIBLE: Product = {
  slug: 'vigiliner-combustible',
  familySlug: 'vigiliner',
  moduleName: 'Combustible',
  moduleSummary:
    'Cargas, tarjetas y kilometraje: cuánto rinde cada unidad y cuánto debería rendir.',
  moduleIcon: 'fuel',
  moduleStage: 'Rendimiento',
  moduleStory: {
    time: '15:40',
    title: 'Carga combustible',
    text: 'La carga queda ligada a la unidad y a sus kilómetros. Vigiliner compara el rendimiento real con el esperado y señala lo que no cuadra.',
  },
  name: 'Vigiliner · Combustible',
  shortDescription: 'Cargas, tarjetas, kilometraje y rendimiento real contra esperado.',
  status: 'disponible',
  iconUrl: 'products/vigiliner-icon.webp',
  logoUrl: 'products/vigiliner.webp',
  logoWidth: 333,
  logoHeight: 351,
  functionalDoc: [
    {
      title: '¿Qué es Combustible?',
      summary: 'Compara los litros que cargó cada unidad con los kilómetros que recorrió.',
      paragraphs: [
        'La empresa paga el combustible con tarjetas Efecticard. Vigiliner recibe esas cargas, las liga con su unidad y calcula cuántos litros se justifican con lo que avanzó el odómetro.',
        'Lo que sobra se llama exceso. No siempre es un problema: puede ser un cobro repetido, una lectura mal escrita o una unidad que necesita servicio. El módulo dice dónde mirar.',
      ],
      callouts: [
        {
          kind: 'example',
          text: 'La EJ-101 avanzó 416 km y su mínimo es de 8 km por litro: se justifican 52 litros. Cargó 80, así que hay 28 litros por explicar.',
        },
        {
          kind: 'warning',
          text: 'Una alerta es una carga por revisar, no una acusación. Primero se piden los tickets y se pregunta.',
        },
      ],
    },
    {
      title: 'Quién participa',
      summary: 'El administrador trabaja el módulo; el monitorista consulta lecturas.',
      items: [
        'Admin de empresa: importa los archivos, liga las tarjetas, revisa el rendimiento y registra lecturas.',
        'Monitorista: ve las lecturas de odómetro en la ficha de una unidad. No tiene el módulo en su menú.',
        'Cliente visualización: no entra a Combustible.',
      ],
    },
    {
      title: 'De dónde salen los datos',
      summary: 'Los archivos se descargan de Efecticard y se suben a Vigiliner.',
      items: [
        'Cargas: del reporte de consumos de Efecticard. Vigiliner no se conecta solo: hay que importarlo.',
        'Tarjetas: del catálogo de Efecticard, el archivo «Parámetros chip».',
        'Kilómetros: del odómetro del tablero. Llegan con cada carga, desde Monitoreo o escritos a mano. Si no hay lecturas, se usa el GPS.',
        'Rendimiento: del estándar de cada modelo, que define tu empresa.',
      ],
    },
    {
      title: 'Cómo se calcula el semáforo',
      summary: 'Kilómetros entre litros, contra el mínimo del modelo.',
      tables: [LIGHTS],
      items: [
        'Litros que se justifican: kilómetros del periodo entre el rendimiento mínimo.',
        'Exceso: los litros cargados menos los que se justifican, al precio promedio que pagó esa unidad.',
      ],
      callouts: [
        {
          kind: 'tip',
          text: 'Compara una semana o más. En pocos días el tanque puede empezar lleno y terminar vacío, y el resultado engaña.',
        },
      ],
    },
  ],
  technicalDoc: [
    {
      title: 'Importar dos veces no duplica',
      paragraphs: [
        'Cada carga se reconoce por su tarjeta y su número de movimiento. Si vuelves a subir el mismo archivo, Vigiliner solo completa lo que faltaba.',
      ],
    },
    {
      title: 'Las alertas se calculan al abrir la pantalla',
      paragraphs: [
        'No se guardan. Si corriges una tarjeta, un estándar o una lectura, el semáforo y las alertas cambian la próxima vez que consultes.',
      ],
    },
    {
      title: 'El tablero y el GPS no se mezclan',
      paragraphs: [
        'El kilometraje oficial es el del tablero. El GPS se usa completo cuando no hay lecturas, y como comparación cuando sí las hay: si difieren más de 25 %, aparece un aviso.',
        'Una lectura en 0, o menor que la anterior, no se usa. Queda señalada para que la revises.',
      ],
    },
    {
      title: 'Efecticard no se modifica desde aquí',
      paragraphs: [
        'Vigiliner solo recuerda qué límites tiene cada tarjeta y qué se recomienda. Los límites se cambian en Efectinet, el portal de Efecticard.',
      ],
    },
    {
      title: 'Un periodo de hasta 93 días',
      paragraphs: ['Es el máximo que se puede consultar de una vez en las pantallas con fecha.'],
    },
  ],
  manualOverview: {
    roleColumns: ['Monitorista', 'Admin de empresa'],
    rows: [
      { capability: 'Ver las lecturas de odómetro de una unidad', values: ['Sí', 'Sí'] },
      { capability: 'Registrar y eliminar lecturas', values: ['—', 'Sí'] },
      { capability: 'Dashboard, cargas y rendimiento', values: ['—', 'Sí'] },
      { capability: 'Importar archivos de Efecticard', values: ['—', 'Sí'] },
      { capability: 'Ligar tarjetas con unidades', values: ['—', 'Sí'] },
      { capability: 'Controles y estándares', values: ['—', 'Sí'] },
    ],
  },
  userManual: [
    {
      id: 'monitor',
      name: 'Monitorista',
      summary: 'Consultas cuánto marca el odómetro de una unidad y cuánto avanzó.',
      steps: [
        {
          title: 'Ver las lecturas de una unidad',
          summary: 'Para saber cuántos kilómetros lleva y de dónde salió el dato.',
          description: [
            'En el menú, entra a Unidades y toca la unidad.',
            'Abre la pestaña «Combustible».',
            'La lectura más reciente está arriba. «Avance» es lo que recorrió desde la anterior.',
            '«Origen» dice de dónde llegó: Efecticard, Monitoreo o Manual.',
          ],
          callouts: [
            {
              kind: 'tip',
              text: 'Si una lectura no coincide con el tablero, avisa al administrador de tu empresa. Tú no puedes registrarla ni eliminarla.',
            },
          ],
          screenshots: [SHOT.lecturasMonitor],
        },
      ],
    },
    {
      id: 'company-admin',
      name: 'Admin de empresa',
      summary: 'Cuidas que cada litro que se paga tenga sus kilómetros.',
      steps: [
        {
          title: 'Dashboard de combustible',
          summary: 'Cuánto se gastó en 30 días y por dónde empezar.',
          description: [
            'Entra a Combustible, en la barra de la izquierda.',
            'Arriba ves el gasto y «¿A dónde se fue el dinero?»: lo justificado, lo no justificado y lo que no se pudo medir.',
            'Baja a «Qué atender» y toca el primer renglón. Está ordenado por impacto.',
            '«Unidades con mayor exceso» y «Posibles irregularidades» te llevan al detalle.',
          ],
          callouts: [
            {
              kind: 'tip',
              text: 'Mira también «Cobertura de la medición». Si es baja, el exceso real puede ser mayor: faltan lecturas, estándares o tarjetas por ligar.',
            },
          ],
          screenshots: [SHOT.dashboard],
        },
        {
          title: 'Importar las cargas de Efecticard',
          summary: 'Sin este paso, no hay cargas que revisar.',
          description: [
            'En Efecticard, descarga el reporte de consumos.',
            'En Vigiliner, entra a Cargas y toca «Importar de Efecticard».',
            'Elige el archivo. Vigiliner reconoce solo si trae tarjetas, consumos o lecturas.',
            'Revisa la vista previa: cuántas cargas son nuevas, cuánto suman y cuáles quedarían sin unidad.',
            'Toca el botón para importar. Hasta ese momento no se guarda nada.',
          ],
          callouts: [
            {
              kind: 'tip',
              text: 'La primera vez, importa antes el catálogo de tarjetas («Parámetros chip»). Así las cargas encuentran su unidad.',
            },
          ],
        },
        {
          title: 'Revisar las cargas',
          summary: 'Qué se cargó, quién, dónde y qué no cuadra.',
          description: [
            'Entra a Cargas. Al abrir muestra solo las de hoy: cambia el periodo si buscas otras.',
            'Marca «Solo con alertas» para ver las que hay que revisar. Pasa el cursor sobre la alerta para leer el motivo.',
            'Si la unidad dice «Sugerida», compárala y toca «Confirmar».',
            'Si el conductor dice «No identificado», toca «Elegir conductor». Vigiliner lo recuerda para las demás cargas de esa tarjeta con ese nombre.',
          ],
          tables: [ALERTS],
          screenshots: [SHOT.cargas],
        },
        {
          title: 'Comparar lo real con lo esperado',
          summary: 'La unidad con más dinero sin explicar está siempre arriba.',
          description: [
            'Entra a Real vs. esperado y elige «7 días» o «30 días».',
            'Empieza por la primera unidad. En la lista ves sus litros, sus kilómetros, su rendimiento y su exceso.',
            'Toca la unidad: Vigiliner explica el resultado con palabras y muestra sus cargas y sus kilómetros por día.',
            'Lee también sus alertas: «Carga sin movimiento», «Salto de más de 2,000 km» o «GPS vs. tablero» avisan que falla el kilometraje, no siempre el combustible.',
            'Busca la carga que no cuadra. Pide el ticket y pregunta al conductor y a la gasolinera antes de decidir.',
          ],
          tables: [LIGHTS],
          callouts: [
            {
              kind: 'warning',
              text: 'La pantalla abre en «Hoy», y un solo día no sirve para comparar. Cambia el periodo antes de sacar conclusiones.',
            },
          ],
          practice: 'fuel',
          screenshots: [SHOT.consumo],
        },
        {
          title: 'Ligar las tarjetas con sus unidades',
          summary: 'Una tarjeta sin unidad es gasto que no se puede medir.',
          description: [
            'Entra a Tarjetas. Arriba dice cuántas están «por revisar»: esperan una decisión tuya.',
            'Revisa las «Sugerida». Si son correctas, toca «Confirmar sugeridas».',
            'Para las demás, abre el menú de los tres puntos y toca «Asignar unidad…».',
            'Si la tarjeta llena un tanque de la empresa, márcala como tanque. Así no afecta el rendimiento de ninguna unidad.',
            'Toca «Volver a enlazar» para que las cargas anteriores que quedaron sin unidad la encuentren.',
          ],
          tables: [LINKS],
          screenshots: [SHOT.tarjetas],
        },
        {
          title: 'Revisar los controles de las tarjetas',
          summary: 'Los límites que evitan una carga de más.',
          description: [
            'Entra a Controles. En cada tarjeta ves lo que tiene hoy y, abajo, lo recomendado.',
            'Lo que está en rojo está apagado. «Qué falta» lo explica.',
            'Cambia el límite en Efectinet, el portal de Efecticard.',
            'Regresa a Controles, toca la tarjeta, escribe lo que quedó y toca «Guardar».',
          ],
          fields: [
            { name: 'Máx. litros', what: 'Lo que cabe en el tanque de la unidad.' },
            { name: 'Combustible', what: 'El que usa la unidad. «Todos» cuenta como apagado.' },
            { name: 'Minutos entre cargas', what: 'Cuánto debe pasar entre una carga y otra.' },
            { name: 'Pedir odómetro', what: 'Si la bomba exige el kilometraje.' },
            {
              name: 'Rendimiento (km/L)',
              what: 'Lo que se espera de la unidad, con su tolerancia.',
            },
            { name: 'Tope diario ($)', what: 'Lo máximo que puede gastar en un día.' },
          ],
          callouts: [
            {
              kind: 'warning',
              text: 'Guardar aquí no cambia la tarjeta. Vigiliner solo anota lo que ya cambiaste en Efectinet.',
            },
          ],
          screenshots: [SHOT.controles],
        },
        {
          title: 'Definir los estándares de rendimiento',
          summary: 'Cuánto debe rendir cada modelo. Sin estándar no hay semáforo.',
          description: [
            'Entra a Estándares y toca «Agregar estándar», o abre los tres puntos para editar uno.',
            'Escribe el mínimo y el máximo en km por litro. El esperado es el punto medio.',
            'Si un modelo aparece escrito de otra forma, agrégalo en «Alias de modelo».',
            'En «Configuración» define los minutos entre cargas y el tope diario de cada proyecto.',
          ],
          callouts: [
            {
              kind: 'tip',
              text: '«Cargar valores de Dirección» agrega de una vez los estándares que ya definió la empresa.',
            },
          ],
          screenshots: [SHOT.estandares],
        },
        {
          title: 'Consultar el kilometraje',
          summary: 'Cuánto avanzó cada unidad y cuáles no se pueden medir.',
          description: [
            'Entra a Kilometraje y elige el periodo.',
            'Filtra por «Sin lecturas» para saber a cuáles les falta el dato.',
            'Para subir muchas lecturas, toca «Importar lecturas», descarga la plantilla, llénala y súbela.',
          ],
          screenshots: [SHOT.kilometraje],
        },
        {
          title: 'Registrar una lectura de odómetro',
          summary: 'Lo que marca el tablero, escrito a mano.',
          description: [
            'Abre la ficha de la unidad y entra a la pestaña «Combustible».',
            'Toca «Registrar lectura» y copia lo que marca el tablero.',
            'Si Vigiliner muestra un aviso, compara la foto. Solo si es correcta, toca «Guardar de todos modos».',
          ],
          fields: [
            { name: 'Fecha', what: 'El día en que se tomó. No puede ser futura.', required: true },
            { name: 'Hora', what: 'Propone la hora actual.', required: true },
            { name: 'Lectura', what: 'Lo que marca el tablero.', required: true },
            {
              name: 'Tipo de medidor',
              what: 'Kilómetros u horas. Después de la primera lectura ya no cambia.',
            },
            {
              name: 'Cambio de tablero u odómetro',
              what: 'Márcalo si el tablero es nuevo y empieza en otro número.',
            },
            { name: 'Comentario', what: 'Obligatorio cuando hubo cambio de tablero.' },
          ],
          screenshots: [SHOT.lecturas],
        },
      ],
    },
  ],
  manualGuides: [
    {
      id: 'preparar-combustible',
      title: 'Preparar Combustible por primera vez',
      role: 'Admin de empresa',
      summary: 'Seis pasos, en este orden, para que el semáforo tenga con qué medir.',
      steps: [
        {
          title: 'Importa tus tarjetas',
          description:
            'En Cargas, toca «Importar de Efecticard» y sube el catálogo «Parámetros chip». Va primero para que las cargas encuentren su unidad.',
        },
        {
          title: 'Liga cada tarjeta con su unidad',
          description: 'En Tarjetas, confirma las sugeridas y asigna las que falten.',
          screenshot: SHOT.tarjetas,
        },
        {
          title: 'Define cuánto debe rendir cada modelo',
          description:
            'En Estándares, toca «Agregar estándar». Sin él, las unidades de ese modelo salen en gris.',
          screenshot: SHOT.estandares,
        },
        {
          title: 'Importa las cargas',
          description: 'Sube el reporte de consumos de Efecticard, también desde Cargas.',
          screenshot: SHOT.cargas,
        },
        {
          title: 'Completa los kilómetros',
          description: 'En Kilometraje, filtra por «Sin lecturas» y registra las que falten.',
          screenshot: SHOT.kilometraje,
        },
        {
          title: 'Mira el resultado',
          description: 'En Real vs. esperado, elige «7 días» o «30 días».',
        },
      ],
    },
    {
      id: 'revisar-exceso-combustible',
      featuredLabel: 'Revisar un exceso de combustible',
      title: 'Revisar una unidad que gastó de más',
      role: 'Admin de empresa',
      summary: 'Del semáforo en rojo a una respuesta.',
      steps: [
        {
          title: 'Encuéntrala en Real vs. esperado',
          description: 'Elige «7 días» o «30 días» y mira la primera de la lista.',
          screenshot: SHOT.consumo,
        },
        {
          title: 'Lee la explicación',
          description:
            'Toca la unidad. Vigiliner dice cuántos litros se justifican con sus kilómetros.',
        },
        {
          title: 'Ubica la carga',
          description: 'En Cargas, busca la unidad y marca «Solo con alertas».',
          screenshot: SHOT.cargas,
        },
        {
          title: 'Pregunta con el ticket en la mano',
          description: 'Habla con el conductor y con la gasolinera antes de decidir.',
        },
        {
          title: 'Pon el límite que faltaba',
          description: 'Cámbialo en Efectinet y anótalo en Controles.',
          screenshot: SHOT.controles,
        },
      ],
    },
    {
      id: 'cierre-semanal-combustible',
      featuredLabel: 'Importar las cargas de la semana',
      title: 'Cerrar la semana de combustible',
      role: 'Admin de empresa',
      summary: 'Una rutina corta para que el dashboard diga la verdad.',
      steps: [
        {
          title: 'Importa el reporte de consumos',
          description: 'Descárgalo de Efecticard y súbelo en Cargas.',
        },
        {
          title: 'Liga lo que quedó suelto',
          description: 'En Tarjetas, revisa las que están por revisar.',
          screenshot: SHOT.tarjetas,
        },
        {
          title: 'Completa los kilómetros',
          description: 'En Kilometraje, filtra por «Sin lecturas» y registra las que falten.',
          screenshot: SHOT.kilometraje,
        },
        {
          title: 'Abre el Dashboard',
          description: 'Empieza por «Qué atender».',
          screenshot: SHOT.dashboard,
        },
      ],
    },
    {
      id: 'tarjeta-de-tanque',
      title: 'Registrar una tarjeta que llena un tanque',
      role: 'Admin de empresa',
      summary: 'Para que esos litros no se le carguen a una unidad.',
      steps: [
        { title: 'Busca la tarjeta', description: 'En Tarjetas, por su número o su usuario.' },
        {
          title: 'Cambia su uso',
          description: 'En los tres puntos, toca «Marcar como tanque».',
          screenshot: SHOT.tarjetas,
        },
        {
          title: 'Compruébalo en el Dashboard',
          description: 'Sus litros aparecen aparte, en «Tanques».',
          screenshot: SHOT.dashboard,
        },
      ],
    },
  ],
};

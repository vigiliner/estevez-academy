/**
 * Words a newcomer may not know. Wherever one appears in doc or manual text it gets a dotted
 * underline and shows its definition on hover/focus (see `renderRichText`). Add a term here and
 * every page of that product picks it up; keep definitions to one plain sentence, as if explaining
 * it to someone on their first day.
 */
export interface GlossaryEntry {
  readonly term: string;
  /** Other spellings or plurals that should also be marked ("requisiciones"). */
  readonly aliases?: readonly string[];
  readonly definition: string;
}

/** Vigiliner has its own: «requisición» there is buying a part, not hiring someone. */
const VIGILINER_GLOSSARY: readonly GlossaryEntry[] = [
  {
    term: 'ECO',
    aliases: ['Número económico'],
    definition: 'El número económico: con el que la empresa identifica a cada unidad.',
  },
  {
    term: 'Odómetro',
    aliases: ['Odómetros'],
    definition: 'El contador del tablero que dice cuántos kilómetros ha recorrido la unidad.',
  },
  {
    term: 'Geocerca',
    aliases: ['Geocercas'],
    definition: 'Una zona dibujada en el mapa, como el patio, una obra o un cliente.',
  },
  {
    term: 'ERP',
    definition: 'El sistema donde la empresa administra a sus empleados.',
  },
  {
    term: 'IMEI',
    definition: 'El número de serie de un equipo GPS. No hay dos iguales.',
  },
  {
    term: 'ICCID',
    definition: 'El número largo impreso en una tarjeta SIM. No hay dos iguales.',
  },
  {
    term: 'SIM',
    definition: 'La tarjeta que le da línea al GPS, como la de un celular.',
  },
  {
    term: 'Requisición',
    aliases: ['Requisiciones'],
    definition: 'El pedido de compra de lo que falta para terminar una reparación.',
  },
  {
    term: 'CSV',
    definition: 'Un archivo con una lista, que se abre en Excel.',
  },
];

const ODOO_GLOSSARY: readonly GlossaryEntry[] = [
  {
    term: 'Requisición',
    aliases: ['Requisiciones', 'Requisición de Personal'],
    definition: 'La solicitud formal que hace un área para que le contraten a alguien.',
  },
  {
    term: 'Vacante',
    aliases: ['Vacantes'],
    definition:
      'Un puesto libre que la empresa quiere cubrir y que se publica para recibir candidatos.',
  },
  {
    term: 'Postulante',
    aliases: ['Postulantes', 'Postulación', 'Postulaciones'],
    definition: 'La persona que se postuló a una vacante y avanza por las etapas del proceso.',
  },
  {
    term: 'Pipeline',
    definition: 'La fila de etapas por la que pasa cada postulante, de "Nuevo" a "Contratado".',
  },
  {
    term: 'Kanban',
    definition:
      'Una vista en columnas, una por etapa, donde cada tarjeta se arrastra a la siguiente.',
  },
  {
    term: 'EPP',
    definition: 'Equipo de protección personal: casco, chaleco, botas y lo que el puesto requiera.',
  },
  {
    term: 'RFC',
    definition: 'Registro Federal de Contribuyentes: la clave fiscal de la persona ante el SAT.',
  },
  {
    term: 'CURP',
    definition:
      'Clave Única de Registro de Población: el identificador oficial de cada persona en México.',
  },
  {
    term: 'NSS',
    definition: 'Número de Seguridad Social: la clave del trabajador ante el IMSS.',
  },
  {
    term: 'Geocerca',
    aliases: ['Geocercas'],
    definition:
      'Una zona dibujada en el mapa; el sistema avisa cuando alguien o algo entra o sale de ella.',
  },
  {
    term: 'Check-in',
    definition: 'Registrar la hora de entrada al trabajo desde el sistema.',
  },
  {
    term: 'Check-out',
    definition: 'Registrar la hora de salida del trabajo desde el sistema.',
  },
  {
    term: 'LFT',
    aliases: ['Ley Federal del Trabajo'],
    definition:
      'La Ley Federal del Trabajo de México: dice cuántos días de vacaciones y qué permisos te tocan.',
  },
  {
    term: 'Periodo de vacaciones',
    aliases: ['Periodos de vacaciones', 'Periodo vacacional'],
    definition:
      'Los días que ganas por cada año que cumples en la empresa; cada periodo tiene su propia fecha de vencimiento.',
  },
  {
    term: 'Días adelantados',
    aliases: ['Adelanto', 'Adelantos', 'Adelantados'],
    definition:
      'Días de vacaciones que pides antes de haberlos ganado completos; se descuentan de tu siguiente periodo.',
  },
  {
    term: 'Aprobador de ausencias',
    aliases: ['Aprobadora de ausencias'],
    definition:
      'La persona que da el primer visto bueno a tus vacaciones y permisos; casi siempre es tu jefe directo.',
  },
  {
    term: 'Permiso de ley',
    aliases: ['Permisos de ley'],
    definition:
      'Un permiso que la ley obliga a dar, como paternidad o lactancia; no se descuenta de tus vacaciones.',
  },
  {
    term: 'Incapacidad',
    aliases: ['Incapacidades'],
    definition:
      'El tiempo que no puedes trabajar por enfermedad, accidente o maternidad, avalado por el IMSS.',
  },
  {
    term: 'Folio IMSS',
    definition: 'El número que trae el certificado de incapacidad que te da el IMSS.',
  },
  {
    term: 'Formato firmado',
    definition:
      'La hoja de tu solicitud impresa y firmada que Recursos Humanos guarda en tu expediente.',
  },
  {
    term: 'System',
    definition:
      'El sistema de Recursos Humanos anterior. Mientras siga activo, algunas solicitudes llegan desde ahí a Odoo.',
  },
  {
    term: 'Tiempo por tiempo',
    aliases: ['TXT'],
    definition:
      'Horas que trabajaste de más y que la empresa te repone con horas libres en otro momento.',
  },
  {
    term: 'Contrato indeterminado',
    aliases: ['Contrato indefinido', 'Contrato por tiempo indeterminado'],
    definition: 'Un contrato sin fecha de fin: no vence, solo se puede cancelar.',
  },
  {
    term: 'Addendum',
    definition:
      'Un documento que se agrega a un contrato para cambiar o aclarar algo sin hacer uno nuevo.',
  },
  {
    term: 'Finiquito',
    aliases: ['Finiquitos'],
    definition: 'El pago final que recibe una persona cuando deja la empresa.',
  },
  {
    term: 'Acta administrativa',
    aliases: ['Actas administrativas', 'Actas Administrativas'],
    definition:
      'El documento que deja por escrito una falta del trabajador, con el artículo 47 de la Ley Federal del Trabajo.',
  },
  {
    term: 'Registro patronal',
    aliases: ['Registro Patronal'],
    definition: 'El número con el que la empresa da de alta a sus trabajadores en el IMSS.',
  },
  {
    term: 'Expediente',
    definition:
      'Los datos y documentos de una persona que RH guarda en su ficha: INE, CURP, comprobantes y demás.',
  },
];

export const GLOSSARIES = { 'odoo-erp': ODOO_GLOSSARY, vigiliner: VIGILINER_GLOSSARY } as const;

export type GlossaryFamily = keyof typeof GLOSSARIES;

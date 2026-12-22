/**
 * The day the reader practices: the brakes of the EJ-101, from the driver's report to the closed
 * order. The names of statuses, buttons and errors are the ones of Vigiliner; the rest is invented.
 */
export type MissionId = 'report' | 'approve' | 'start' | 'pause' | 'request' | 'close';

export interface Mission {
  readonly id: MissionId;
  readonly time: string;
  readonly title: string;
  readonly text: string;
  /** What the reader takes away, said when the moment is solved. */
  readonly learnt: string;
}

export const MISSIONS: readonly Mission[] = [
  {
    id: 'report',
    time: '11:20',
    title: 'Llega un reporte de frenos',
    text: 'El conductor lo mandó desde su celular. Léelo y decide qué hacer con él.',
    learnt: 'La orden ya existe y el reporte quedó como «Convertido en OT».',
  },
  {
    id: 'approve',
    time: '11:35',
    title: 'La orden espera un visto bueno',
    text: 'Toda orden nace pendiente de aprobación, aunque la crees tú. Sin ese paso nadie puede tocar la unidad.',
    learnt: 'Aprobada. En la bitácora quedó quién la aprobó y a qué hora.',
  },
  {
    id: 'start',
    time: '11:50',
    title: 'Dale fecha, taller y arranque',
    text: 'Prográmala y, cuando la unidad entre al taller, inicia el trabajo.',
    learnt: 'La unidad ya está arriba y su estatus cambió solo a «En mantenimiento».',
  },
  {
    id: 'pause',
    time: '12:30',
    title: 'Hacen falta dos discos',
    text: 'El mecánico pide dos discos de freno. Agrégalos del inventario y mira qué pasa.',
    learnt: 'En espera de refacciones: cualquiera que abra la orden sabe por qué está detenida.',
  },
  {
    id: 'request',
    time: '12:45',
    title: 'Pide la pieza que falta',
    text: 'Crea la requisición y llévala hasta que la pieza esté en el almacén.',
    learnt: 'Ya hay dos discos en existencia. El trabajo puede seguir.',
  },
  {
    id: 'close',
    time: '16:10',
    title: 'Termina y cierra la orden',
    text: 'Reanuda, agrega los discos, termina el trabajo y cierra. El tablero marca 48,241 km.',
    learnt: 'Orden cerrada: la unidad recuperó su estatus y su odómetro quedó al día.',
  },
];

export type OrderStatus =
  | 'Pendiente de aprobación'
  | 'Aprobada'
  | 'Programada'
  | 'En proceso'
  | 'En espera de refacciones'
  | 'Terminada'
  | 'Cerrada';

export type RequestStatus =
  'Borrador' | 'Pendiente de aprobación' | 'Aprobada' | 'Enviada a compras' | 'Recibida';

export type ActionId =
  | 'convert'
  | 'review'
  | 'discard'
  | 'approve'
  | 'reject'
  | 'cancel'
  | 'schedule'
  | 'start'
  | 'unschedule'
  | 'wait'
  | 'finish'
  | 'resume'
  | 'close'
  | 'reopen';

export interface Action {
  readonly id: ActionId;
  readonly label: string;
  readonly main?: boolean;
}

const CANCEL: Action = { id: 'cancel', label: 'Cancelar…' };

export const REPORT_ACTIONS: readonly Action[] = [
  { id: 'convert', label: 'Convertir en orden de trabajo', main: true },
  { id: 'review', label: 'Poner en revisión' },
  { id: 'discard', label: 'Descartar…' },
];

/** The buttons each status has in Vigiliner. */
export const ORDER_ACTIONS: Record<OrderStatus, readonly Action[]> = {
  'Pendiente de aprobación': [
    { id: 'approve', label: 'Aprobar', main: true },
    { id: 'reject', label: 'Rechazar…' },
    CANCEL,
  ],
  Aprobada: [{ id: 'schedule', label: 'Programar…', main: true }, CANCEL],
  Programada: [
    { id: 'start', label: 'Iniciar trabajo', main: true },
    { id: 'unschedule', label: 'Desprogramar' },
    CANCEL,
  ],
  'En proceso': [
    { id: 'wait', label: 'En espera de refacciones' },
    { id: 'finish', label: 'Terminar…', main: true },
    CANCEL,
  ],
  'En espera de refacciones': [{ id: 'resume', label: 'Reanudar', main: true }, CANCEL],
  Terminada: [
    { id: 'close', label: 'Cerrar orden', main: true },
    { id: 'reopen', label: 'Reabrir' },
  ],
  Cerrada: [],
};

/** Why these buttons are not for this story. */
export const DETOURS: Partial<Record<ActionId, string>> = {
  discard:
    'Descartar pide un motivo y termina el reporte ahí. Es para fallas repetidas o equivocadas; unos frenos que no responden necesitan una orden.',
  reject:
    'Rechazar pide un motivo y la orden ya no se puede retomar. La falla es real: esta unidad necesita el trabajo.',
  cancel:
    'Cancelar pide un motivo y es definitivo. La unidad se quedaría sin reparar y habría que empezar otra orden.',
  unschedule:
    'Desprogramar la regresa a «Aprobada». Sirve si cambia el día; aquí la unidad ya está en la puerta.',
  reopen:
    'Reabrir la regresa a «En proceso». Sirve si algo quedó mal; aquí los frenos ya están probados.',
};

export const PRIORITIES = ['Baja', 'Media', 'Alta', 'Urgente'] as const;
export type Priority = (typeof PRIORITIES)[number];

export const DATES = ['Hoy, 12:00', 'El viernes, 09:00'] as const;
export const WORKSHOPS = [
  'Taller propio, patio norte',
  'Frenos y Suspensiones del Centro',
] as const;

export interface RequestStep {
  readonly label: string;
  readonly next: RequestStatus;
  readonly notice: string;
}

/** A purchase request only goes forward here, one status at a time. */
export const REQUEST_STEPS: Partial<Record<RequestStatus, RequestStep>> = {
  Borrador: {
    label: 'Enviar a aprobación',
    next: 'Pendiente de aprobación',
    notice: 'Enviada. Mientras era borrador podías cambiarla; ahora ya no.',
  },
  'Pendiente de aprobación': {
    label: 'Aprobar',
    next: 'Aprobada',
    notice: 'Aprobada. Falta avisarle a compras.',
  },
  Aprobada: {
    label: 'Marcar enviada a compras…',
    next: 'Enviada a compras',
    notice: 'Vigiliner no compra: solo lleva el control. El proveedor trae el disco en camino.',
  },
  'Enviada a compras': {
    label: 'Marcar recibida',
    next: 'Recibida',
    notice: 'La pieza llegó al taller.',
  },
};

export interface Answer {
  readonly text: string;
  readonly right: boolean;
}

export const STOCK_ANSWERS: readonly Answer[] = [
  { text: 'Dos: al marcarla recibida se sumó sola', right: false },
  { text: 'Uno, hasta que registre la entrada en Refacciones', right: true },
];

export const NEEDED = 2;
export const DASHBOARD_KM = 48_241;

/** What is wrong with the exit reading, or null. The first check is Vigiliner's. */
export function exitError(text: string): string | null {
  const clean = text.replaceAll(/[\s,]/g, '');
  if (!/^\d{1,9}$/.test(clean)) return 'Odómetro inválido';
  return Number(clean) === DASHBOARD_KM
    ? null
    : 'El tablero marca otro número. Compáralo cifra por cifra.';
}

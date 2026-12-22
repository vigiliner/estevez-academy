/** The invented fleet and the challenges of the practice map. Nothing here is a real vehicle. */

export interface PracticeUnit {
  readonly id: string;
  readonly plate: string;
  readonly driver: string;
  readonly speed: number;
  /** What the detail panel says about its movement. */
  readonly movement: string;
  readonly odometer: number;
  readonly locked: boolean;
  /** Where it is on the map, in % of the drawing. */
  readonly x: number;
  readonly y: number;
}

export type RemoteAction = 'off' | 'on' | 'alarm' | 'position';
export type CommandState = 'Enviando' | 'En ruta' | 'Confirmado';

export interface Command {
  readonly id: number;
  readonly unitId: string;
  readonly label: string;
  readonly state: CommandState;
}

export const PRACTICE_FLEET: readonly PracticeUnit[] = [
  {
    id: 'EJ-101',
    plate: 'ABX-101-A',
    driver: 'Ana López Martínez',
    speed: 62,
    movement: 'En movimiento',
    odometer: 48210,
    locked: false,
    x: 30,
    y: 36,
  },
  {
    id: 'EJ-102',
    plate: 'BCX-102-A',
    driver: 'Carlos Ramírez Soto',
    speed: 0,
    movement: 'En alto · 4 min',
    odometer: 73954,
    locked: false,
    x: 58,
    y: 24,
  },
  {
    id: 'EJ-103',
    plate: 'CDX-103-A',
    driver: 'Lucía Torres Navarro',
    speed: 0,
    movement: 'Detenida · 2 h',
    odometer: 120480,
    locked: false,
    x: 74,
    y: 62,
  },
  {
    id: 'EJ-104',
    plate: 'DEX-104-A',
    driver: 'Miguel Ángel Castro',
    speed: 88,
    movement: 'En movimiento',
    odometer: 31877,
    locked: false,
    x: 24,
    y: 72,
  },
];

export const ACTION_LABELS: Record<RemoteAction, string> = {
  off: 'Desactivar Unidad',
  on: 'Activar Unidad',
  alarm: 'Activar alarma',
  position: 'Solicitar posición',
};

export type MissionId = 'find' | 'wait' | 'lock' | 'unlock';

export interface Mission {
  readonly id: MissionId;
  readonly title: string;
  readonly text: string;
  /** What the reader learnt, shown when it is done. */
  readonly learnt: string;
}

export const MISSIONS: readonly Mission[] = [
  {
    id: 'find',
    title: 'Encuentra a quien va muy rápido',
    text: 'Una unidad pasó de 80 km/h. Búscala en la lista o en el mapa y ábrela.',
    learnt: 'El mapa pone en rojo la velocidad de quien pasa de 80 km/h.',
  },
  {
    id: 'wait',
    title: 'Te piden detener la EJ-101',
    text: 'Abre la EJ-101, toca «Desactivar Unidad», lee la advertencia y decide qué es lo más seguro.',
    learnt: 'Cancelar fue lo correcto: iba en marcha. Primero se llama al conductor.',
  },
  {
    id: 'lock',
    title: 'Ahora sí: desactiva la EJ-103',
    text: 'Está estacionada desde hace 2 horas. Desactívala y espera la confirmación.',
    learnt: 'La orden termina cuando el GPS la confirma, no cuando la envías.',
  },
  {
    id: 'unlock',
    title: 'Devuélvela a la ruta',
    text: 'Activa la EJ-103. Su tablero marca 120,512 km.',
    learnt: 'Capturar el odómetro al activar mantiene al día el kilometraje.',
  },
];

/** The word Vigiliner asks to type before it stops an engine. */
export const CONFIRM_WORD = 'CONFIRMAR';

/** Why an odometer reading is not accepted, in Vigiliner's own words, or null when it is fine. */
export function odometerError(text: string, last: number): string | null {
  const clean = text.replaceAll(/[,\s]/g, '');
  if (!/^\d+$/.test(clean)) return 'Debe ser un número entero de km';
  if (Number(clean) < last) {
    return `No puede ser menor al último registrado (${last.toLocaleString('en-US')} km)`;
  }
  return null;
}

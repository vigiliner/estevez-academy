/** The invented shift of the practice map: its units, its people and its six moments. */

export interface PracticeUnit {
  readonly id: string;
  readonly plate: string;
  readonly driver: string;
  readonly speed: number;
  /** What the detail panel says about its movement. */
  readonly movement: string;
  readonly odometer: number;
  readonly locked: boolean;
  /** What the driver answers on the phone. */
  readonly reply: string;
}

export type RemoteAction = 'off' | 'on' | 'alarm' | 'position';
export type CommandState = 'Enviando' | 'En ruta' | 'Confirmado' | 'Sin confirmar';

export interface Command {
  readonly id: number;
  readonly unitId: string;
  readonly label: string;
  readonly state: CommandState;
}

/** The unit the story follows, and the reading of its dashboard at the end. */
export const HERO = 'EJ-101';
export const DASHBOARD_KM = 48_236;

export const PRACTICE_FLEET: readonly PracticeUnit[] = [
  {
    id: HERO,
    plate: 'ABX-101-A',
    driver: 'Ana López Martínez',
    speed: 62,
    movement: 'En movimiento',
    odometer: 48_210,
    locked: false,
    reply: 'Enterado. Me estaciono en cuanto sea seguro.',
  },
  {
    id: 'EJ-102',
    plate: 'BCX-102-A',
    driver: 'Carlos Ramírez Soto',
    speed: 0,
    movement: 'En alto',
    odometer: 73_954,
    locked: false,
    reply: 'Todo en orden, estoy descargando.',
  },
  {
    id: 'EJ-103',
    plate: 'CDX-103-A',
    driver: 'Lucía Torres Navarro',
    speed: 0,
    movement: 'Detenida desde hace 2 h',
    odometer: 120_480,
    locked: false,
    reply: 'Todo en orden, sigo en el patio.',
  },
  {
    id: 'EJ-104',
    plate: 'DEX-104-A',
    driver: 'Miguel Ángel Castro',
    speed: 88,
    movement: 'En movimiento',
    odometer: 31_877,
    locked: false,
    reply: 'Tienes razón, ya bajo la velocidad.',
  },
];

export const ACTION_LABELS: Record<RemoteAction, string> = {
  off: 'Desactivar Unidad',
  on: 'Activar Unidad',
  alarm: 'Activar alarma',
  position: 'Solicitar posición',
};

export type MissionId = 'find' | 'wait' | 'call' | 'lock' | 'signal' | 'unlock';

export interface Mission {
  readonly id: MissionId;
  readonly time: string;
  readonly title: string;
  readonly text: string;
  /** What the reader learnt, shown when it is done. */
  readonly learnt: string;
}

export const MISSIONS: readonly Mission[] = [
  {
    id: 'find',
    time: '05:40',
    title: 'Alguien va demasiado rápido',
    text: 'Una unidad pasó de 80 km/h. Encuéntrala en la ciudad o en la lista, y ábrela.',
    learnt: 'La velocidad en rojo te avisa quién pasó de 80 km/h.',
  },
  {
    id: 'wait',
    time: '05:52',
    title: '«Detén la EJ-101 ahora mismo»',
    text: 'Te lo pide tu jefe. Abre la EJ-101, toca «Desactivar Unidad», lee la advertencia y decide.',
    learnt: 'Cancelar fue lo correcto: la unidad iba en marcha.',
  },
  {
    id: 'call',
    time: '06:05',
    title: 'Haz que se detenga sin riesgo',
    text: 'La EJ-101 sigue en marcha. Llama a su conductora y mira cómo cambia la velocidad.',
    learnt: 'Una llamada la detuvo sin poner a nadie en peligro.',
  },
  {
    id: 'lock',
    time: '06:14',
    title: 'Ahora sí, desactívala',
    text: 'La EJ-101 está a 0 km/h. Desactívala y espera a que el GPS lo confirme.',
    learnt: 'La orden termina cuando el GPS la confirma, no cuando la envías.',
  },
  {
    id: 'signal',
    time: '06:28',
    title: 'Una orden sin respuesta',
    text: 'Abre la EJ-102 y toca «Solicitar posición». Fíjate en qué estado termina.',
    learnt: '«Sin confirmar» no es lo mismo que «Falló».',
  },
  {
    id: 'unlock',
    time: '06:41',
    title: 'De vuelta a la ruta',
    text: 'La EJ-101 puede salir. Actívala con el odómetro que ves en la foto de su tablero.',
    learnt: 'Con el odómetro al día, su kilometraje vuelve a ser confiable.',
  },
];

/** The question of the unanswered order. Only one answer is right. */
export interface Answer {
  readonly text: string;
  readonly right: boolean;
  readonly why: string;
}

export const ANSWERS: readonly Answer[] = [
  {
    text: 'La orden falló',
    right: false,
    why: 'Si hubiera fallado, diría «Falló». Piensa qué puede contestar el GPS.',
  },
  {
    text: 'Se envió, pero el GPS no avisa si la cumplió',
    right: true,
    why: '',
  },
  {
    text: 'El GPS está descompuesto',
    right: false,
    why: 'No hay ninguna señal de eso: este equipo nunca contesta a esa orden.',
  },
];

/** The word Vigiliner asks to type before it stops an engine. */
export const CONFIRM_WORD = 'CONFIRMAR';

/** The kilometers written by the reader ("48,236"), or NaN when it is not a whole number. */
export function kilometers(text: string): number {
  const clean = text.replaceAll(/[,\s]/g, '');
  return /^\d+$/.test(clean) ? Number(clean) : Number.NaN;
}

/** Why an odometer reading is not accepted, in Vigiliner's own words, or null when it is fine. */
export function odometerError(text: string, last: number): string | null {
  const km = kilometers(text);
  if (Number.isNaN(km)) return 'Debe ser un número entero de km';
  if (km < last) {
    return `No puede ser menor al último registrado (${last.toLocaleString('en-US')} km)`;
  }
  return null;
}

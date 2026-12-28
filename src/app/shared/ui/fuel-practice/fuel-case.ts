/**
 * The case the reader practices: the EJ-101 loaded more fuel than its kilometers explain. From the
 * red light to the control that stops it from happening again. The names of screens, columns,
 * alerts and messages are the ones of Vigiliner; the figures are invented.
 */
export type MissionId = 'find' | 'measure' | 'spot' | 'ask' | 'prevent';

export interface Mission {
  readonly id: MissionId;
  /** How the timeline names the moment. */
  readonly mark: string;
  readonly title: string;
  readonly text: string;
  /** What the reader takes away, said when the moment is solved. */
  readonly learnt: string;
}

/** The week of the EJ-101. What it can justify is always kilometers ÷ minimum yield. */
export const WEEK = { liters: 80, km: 416, min: 8, price: 24 } as const;
export const JUSTIFIED = WEEK.km / WEEK.min;
export const EXCESS = WEEK.liters - JUSTIFIED;

export const MISSIONS: readonly Mission[] = [
  {
    id: 'find',
    mark: '1. Encontrar',
    title: '¿Por cuál unidad empiezas?',
    text: 'Es lunes. Abres «Real vs. esperado» con los últimos 7 días. Toca la unidad que hay que revisar primero.',
    learnt: 'La EJ-101 está en rojo: rindió menos del 80 % de su mínimo y tiene el mayor exceso.',
  },
  {
    id: 'measure',
    mark: '2. Medir',
    title: '¿Cuántos litros se justifican?',
    text: 'La EJ-101 avanzó 416 km y su rendimiento mínimo es de 8 km por litro. Mueve el nivel hasta los litros que explican ese recorrido.',
    learnt: `416 km entre 8 km/L son ${JUSTIFIED} litros. Cargó ${WEEK.liters}: hay ${EXCESS} litros que sus kilómetros no explican.`,
  },
  {
    id: 'spot',
    mark: '3. Ubicar',
    title: '¿Cuál carga no cuadra?',
    text: 'Estas son las cargas de la semana. Una tiene algo raro. Tócala.',
    learnt:
      'Dos cargas el mismo día, con seis minutos de diferencia y sin moverse. Vigiliner la marca «Doble carga».',
  },
  {
    id: 'ask',
    mark: '4. Preguntar',
    title: 'Encontraste algo raro. ¿Y ahora?',
    text: 'La alerta señala una carga por revisar, pero no dice qué pasó. ¿Qué haces?',
    learnt: 'La tarjeta se pasó dos veces por la misma carga. La gasolinera devolvió el dinero.',
  },
  {
    id: 'prevent',
    mark: '5. Evitar',
    title: 'Que no vuelva a pasar',
    text: 'En «Controles», la tarjeta de la EJ-101 dice «Sin frecuencia mínima entre cargas». ¿Cómo lo corriges?',
    learnt: 'Con 240 minutos entre cargas, la tarjeta ya no acepta dos cargas seguidas.',
  },
];

export type Light = 'Rojo' | 'Amarillo' | 'Verde' | 'Gris';

export interface UnitRow {
  readonly unit: string;
  readonly liters: string;
  readonly km: string;
  readonly yield: string;
  readonly excess: string;
  readonly light: Light;
  /** Why this is not the first one. Null: it is. */
  readonly why: string | null;
}

export const UNIT_ROWS: readonly UnitRow[] = [
  {
    unit: 'EJ-104',
    liters: '310 L',
    km: '1,550 km',
    yield: '5 km/L',
    excess: '$0',
    light: 'Verde',
    why: 'La EJ-104 es la que más cargó, pero es un camión y recorrió 1,550 km. Rindió lo que debe: cargar mucho no es un problema.',
  },
  {
    unit: 'EJ-101',
    liters: '80 L',
    km: '416 km',
    yield: '5.2 km/L',
    excess: '$672',
    light: 'Rojo',
    why: null,
  },
  {
    unit: 'EJ-103',
    liters: '45 L',
    km: '495 km',
    yield: '11 km/L',
    excess: '$90',
    light: 'Amarillo',
    why: 'La EJ-103 quedó apenas abajo de su mínimo. Vigílala, pero hay una mucho más lejos.',
  },
  {
    unit: 'EJ-105',
    liters: '40 L',
    km: 'Sin dato',
    yield: '—',
    excess: '—',
    light: 'Gris',
    why: 'A la EJ-105 le faltan lecturas de odómetro. Gris no es malo ni bueno: no se puede medir hasta tenerlas.',
  },
];

export interface LoadRow {
  readonly when: string;
  readonly liters: string;
  readonly odometer: string;
  readonly why: string | null;
}

export const LOAD_ROWS: readonly LoadRow[] = [
  {
    when: 'Martes, 07:10',
    liters: '24 L',
    odometer: '54,122 km',
    why: 'La del martes es una carga normal: 24 litros, y la siguiente fue dos días después.',
  },
  {
    when: 'Jueves, 07:05',
    liters: '28 L',
    odometer: '54,330 km',
    why: 'Vas cerca. Esta fue la primera del jueves, y ya había recorrido 208 km. Mira la que sigue.',
  },
  {
    when: 'Jueves, 07:11',
    liters: '28 L',
    odometer: '54,330 km',
    why: null,
  },
];

export type Outcome = 'right' | 'repeat' | 'wrong';

export interface Choice {
  readonly label: string;
  readonly outcome: Outcome;
  /** What it would have caused. Empty for the right one. */
  readonly why: string;
}

export const ASK_CHOICES: readonly Choice[] = [
  {
    label: 'Descontarle los litros al conductor',
    outcome: 'wrong',
    why: 'Todavía no sabes qué pasó. Vigiliner lo dice así: «Cargas a revisar, no acusaciones».',
  },
  {
    label: 'Pedir los tickets y hablar con el conductor y la gasolinera',
    outcome: 'right',
    why: '',
  },
  {
    label: 'Dejarlo pasar: fue una sola vez',
    outcome: 'repeat',
    why: 'Pasaron cuatro semanas y nadie preguntó. Se repitió cada jueves: 112 litros que nadie explica.',
  },
];

export const PREVENT_CHOICES: readonly Choice[] = [
  {
    label: 'Escribir 240 minutos en Vigiliner. Con eso queda',
    outcome: 'wrong',
    why: 'Vigiliner no cambia nada en Efecticard: solo anota lo que tiene la tarjeta. El límite se pone en Efectinet.',
  },
  {
    label: 'Cambiar el límite en Efectinet y después anotarlo en «Controles»',
    outcome: 'right',
    why: '',
  },
  {
    label: 'Dejar la unidad sin tarjeta',
    outcome: 'wrong',
    why: 'La EJ-101 tiene que salir mañana. El problema es que la tarjeta no tiene límite, no la tarjeta.',
  },
];

/** What to tell the reader about the liters they set, or null when they are the right ones. */
export function measureError(liters: number): string | null {
  if (liters === JUSTIFIED) return null;
  if (liters >= WEEK.liters) {
    return `Eso es lo que cargó. Busca lo que se justifica: ${WEEK.km} km entre ${WEEK.min} km por litro.`;
  }
  const km = liters * WEEK.min;
  if (liters > JUSTIFIED) {
    return `Con ${liters} litros habría avanzado al menos ${km} km, y solo avanzó ${WEEK.km}. Baja el nivel.`;
  }
  return `Con ${liters} litros solo se explican ${km} km, y avanzó ${WEEK.km}. Sube el nivel.`;
}

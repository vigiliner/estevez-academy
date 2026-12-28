/**
 * The case the reader practices: giving Daniela, the new night monitor, exactly the access they
 * need, from the invitation to their last day. The names of roles, options and buttons are the ones
 * of Vigiliner; the people and the units are invented.
 */
export type MissionId = 'invite' | 'see' | 'check' | 'pause' | 'close';

export interface Mission {
  readonly id: MissionId;
  /** How the timeline names the moment. */
  readonly mark: string;
  readonly title: string;
  readonly text: string;
  /** What the reader takes away, said when the moment is solved. */
  readonly learnt: string;
}

export const MISSIONS: readonly Mission[] = [
  {
    id: 'invite',
    mark: '1. Invitar',
    title: '¿Con qué rol la invitas?',
    text: 'Mañana empieza una persona nueva: Daniela. Vigilará la flota de noche y, si roban un camión, tendrá que detenerlo.',
    learnt: 'Monitorista: ve el mapa y puede enviar acciones remotas, pero no administra personas.',
  },
  {
    id: 'see',
    mark: '2. Qué ve',
    title: 'Enciende solo lo que debe ver',
    text: 'Debe ver toda la flota vehicular, también los camiones que lleguen después. No debe ver el equipo menor ni la EJ-101, el auto de Dirección.',
    learnt:
      'Llegó la EJ-106 y se encendió sola. «Todas excepto estas» incluye las unidades futuras.',
  },
  {
    id: 'check',
    mark: '3. Comprobar',
    title: 'Ya estás dentro de su cuenta',
    text: 'Usaste «Entrar como este usuario» para comprobar qué ve. El mapa está bien. ¿Qué haces ahora?',
    learnt: 'Miraste, no tocaste nada y saliste. Todo quedó como estaba.',
  },
  {
    id: 'pause',
    mark: '4. Pausar',
    title: 'Se va dos semanas de vacaciones',
    text: 'Nadie debe entrar con su cuenta mientras no está. A su regreso debe encontrar todo igual.',
    learnt:
      'El patio quedó a oscuras para esa cuenta, pero su rol, su perfil y sus unidades siguen guardados.',
  },
  {
    id: 'close',
    mark: '5. Cerrar',
    title: 'Hoy es su último día',
    text: 'Pasó un año y deja la empresa. ¿Qué haces con su cuenta?',
    learnt: 'Se revocó el acceso el mismo día. Ya no hay ninguna llave suelta.',
  },
];

export type Outcome = 'right' | 'wrong';

export interface Choice {
  readonly label: string;
  readonly outcome: Outcome;
  /** What it would have caused. Empty for the right one. */
  readonly why: string;
}

export const CHOICES: Record<Exclude<MissionId, 'see'>, readonly Choice[]> = {
  invite: [
    {
      label: 'Admin de empresa',
      outcome: 'wrong',
      why: 'También podría invitar personas y quitarles el acceso. Es más de lo que su trabajo pide.',
    },
    { label: 'Monitorista', outcome: 'right', why: '' },
    {
      label: 'Cliente visualización',
      outcome: 'wrong',
      why: 'Ese rol solo mira. Si roban un camión a las 3 de la mañana, no podría detenerlo.',
    },
  ],
  check: [
    {
      label: 'Probar «Desactivar Unidad», para ver si le funciona',
      outcome: 'wrong',
      why: 'No es una simulación: la unidad se detendría de verdad, y en el historial aparecería Daniela.',
    },
    {
      label: 'Cambiarle la contraseña por una más fácil',
      outcome: 'wrong',
      why: 'Vigiliner no lo permite desde aquí. La contraseña es de cada persona.',
    },
    { label: 'Solo mirar y tocar «Volver a mi cuenta»', outcome: 'right', why: '' },
  ],
  pause: [
    {
      label: 'Revocar acceso',
      outcome: 'wrong',
      why: 'Eso borra su perfil y su rol. A su regreso habría que invitarla y configurarla otra vez.',
    },
    { label: 'Desactivar acceso', outcome: 'right', why: '' },
    {
      label: 'Nada: son solo dos semanas',
      outcome: 'wrong',
      why: 'Quien tenga su contraseña podría entrar y detener una unidad durante dos semanas.',
    },
  ],
  close: [
    {
      label: 'Desactivar acceso, por si regresa',
      outcome: 'wrong',
      why: 'No podría entrar, pero su cuenta seguiría ahí y alguien podría activarla por error.',
    },
    {
      label: 'Quitarle las unidades y dejar la cuenta',
      outcome: 'wrong',
      why: 'Todavía podría entrar a Vigiliner. Quien ya no trabaja aquí no debe tener cuenta.',
    },
    { label: 'Revocar acceso hoy mismo', outcome: 'right', why: '' },
  ],
};

export type UnitKind = 'car' | 'pickup' | 'truck' | 'equipment';

export interface YardUnit {
  readonly name: string;
  readonly kind: UnitKind;
  readonly what: string;
}

export const DIRECTION = 'EJ-101';
export const YARD: readonly YardUnit[] = [
  { name: DIRECTION, kind: 'car', what: 'auto de Dirección' },
  { name: 'EJ-102', kind: 'pickup', what: 'camioneta' },
  { name: 'EJ-103', kind: 'truck', what: 'camión' },
  { name: 'EJ-104', kind: 'truck', what: 'camión' },
  { name: 'EJ-105', kind: 'equipment', what: 'generador, equipo menor' },
];
/** The truck that arrives two weeks later: it tells one option from the other. */
export const NEW_UNIT: YardUnit = { name: 'EJ-106', kind: 'truck', what: 'camión nuevo' };

export type Profile = 'none' | 'fleet';
export type Scope = 'all' | 'only' | 'except';

export interface Access {
  readonly profile: Profile;
  readonly scope: Scope;
  readonly units: readonly string[];
}

export const START: Access = { profile: 'none', scope: 'all', units: [] };

/** The same rule as Vigiliner: the profile limits the types, and the list, the units. */
export function canSee({ profile, scope, units }: Access, unit: YardUnit): boolean {
  if (profile === 'fleet' && unit.kind === 'equipment') return false;
  if (scope === 'all') return true;
  return units.includes(unit.name) === (scope === 'only');
}

export type Verdict = { readonly kind: 'right' | 'later' | 'wrong'; readonly why: string };

const wrong = (why: string): Verdict => ({ kind: 'wrong', why });

/** What to answer when the reader saves. "later": it looks right today, and fails with a new unit. */
export function judge(access: Access): Verdict {
  if (access.scope !== 'all' && !access.units.length) {
    return wrong('Elige al menos una unidad, o elige «Todas sus unidades».');
  }
  const seen = YARD.filter((unit) => canSee(access, unit));
  const dark = YARD.filter((unit) => !seen.includes(unit));
  if (seen.some((unit) => unit.kind === 'equipment')) {
    return wrong(
      'El generador sigue encendido. Un perfil deja fuera todo el equipo menor de una vez.',
    );
  }
  if (seen.some((unit) => unit.name === DIRECTION)) {
    return wrong(
      'Todavía vería la EJ-101. Un perfil trabaja por tipo: para una sola unidad, usa la lista.',
    );
  }
  const missing = dark.find((unit) => unit.name !== DIRECTION && unit.kind !== 'equipment');
  if (missing) {
    return wrong(`La ${missing.name} quedó a oscuras: nadie la vigilaría de noche.`);
  }
  if (access.scope === 'only') {
    return {
      kind: 'later',
      why: 'Llegó la EJ-106 y quedó a oscuras. «Solo estas» no incluye las unidades nuevas.',
    };
  }
  if (access.profile === 'none') {
    return wrong(
      'Hoy se ve bien, pero el próximo generador aparecería encendido. Deja fuera el tipo con un perfil.',
    );
  }
  return { kind: 'right', why: '' };
}

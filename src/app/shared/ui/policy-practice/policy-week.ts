/**
 * The days the reader practices: the insurance policy of the EJ-101, from the first notice to the
 * renewed paper. The names of screens, buttons, statuses and errors are the ones of Vigiliner; the
 * rest is invented.
 */
export type MissionId = 'find' | 'ask' | 'open' | 'fill' | 'check';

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
    id: 'find',
    mark: '3 mar',
    title: '¿Qué unidad no debe salir hoy?',
    text: 'Abres Vencimientos y hay cuatro pendientes. Toca el que no puede esperar ni un viaje más.',
    learnt: 'La EJ-103 se queda en el patio: circulaba sin seguro desde hace tres días.',
  },
  {
    id: 'ask',
    mark: '3 mar',
    title: 'A la EJ-101 le quedan 12 días',
    text: 'Su póliza de seguro está «Próximo». Hoy sigue cubierta. ¿Qué haces?',
    learnt: 'Pediste la renovación con tiempo. La aseguradora la manda en unos días.',
  },
  {
    id: 'open',
    mark: '8 mar',
    title: 'Llegó la póliza nueva',
    text: 'Hay que guardarla en Vigiliner sin perder la anterior. ¿Qué botón usas?',
    learnt: 'El formulario se abrió con la unidad y el tipo de trámite ya elegidos.',
  },
  {
    id: 'fill',
    mark: '8 mar',
    title: 'Copia los datos de la póliza',
    text: 'Esta es la póliza que mandó la aseguradora. Compara cada dato antes de guardar.',
    learnt: 'Trámite registrado. El paraguas de la EJ-101 cubre un año más, sin un día de hueco.',
  },
  {
    id: 'check',
    mark: '8 mar',
    title: 'Comprueba que quedó bien',
    text: 'La EJ-101 salió de los pendientes. Queda una duda por resolver.',
    learnt: 'Cada renovación es un registro nuevo. La historia de la unidad queda completa.',
  },
];

export interface DueRow {
  readonly unit: string;
  readonly type: string;
  readonly status: 'Vencido' | 'Sin registro' | 'Próximo';
  readonly days: string;
  /** Why this is not the most urgent one. Null: it is. */
  readonly why: string | null;
}

/** In the order Vigiliner shows them: overdue, without a record, about to end. */
export const DUE_ROWS: readonly DueRow[] = [
  {
    unit: 'EJ-103',
    type: 'Póliza de seguro',
    status: 'Vencido',
    days: 'Venció hace 3 días',
    why: null,
  },
  {
    unit: 'EJ-104',
    type: 'Tenencia / refrendo',
    status: 'Sin registro',
    days: '—',
    why: '«Sin registro» quiere decir que nadie lo ha capturado, no que falte el pago. Investígalo hoy, pero hay algo más grave.',
  },
  {
    unit: 'EJ-101',
    type: 'Póliza de seguro',
    status: 'Próximo',
    days: 'Vence en 12 días',
    why: 'La EJ-101 todavía está cubierta 12 días. Es la siguiente, no la primera.',
  },
  {
    unit: 'EJ-105',
    type: 'Verificación de emisiones',
    status: 'Próximo',
    days: 'Vence en 21 días',
    why: 'A la verificación de la EJ-105 le quedan 21 días. Busca la que ya se pasó.',
  },
];

export type Outcome = 'right' | 'lapse' | 'wrong';

export interface Choice {
  readonly label: string;
  readonly outcome: Outcome;
  /** What it would have caused. Empty for the right one. */
  readonly why: string;
}

export const ASK_CHOICES: readonly Choice[] = [
  {
    label: 'Esperar: todavía está cubierta',
    outcome: 'lapse',
    why: 'Pasaron los 12 días y nadie la renovó. Hoy la EJ-101 circula sin seguro: un golpe lo paga la empresa.',
  },
  {
    label: 'Pedir hoy la renovación a la aseguradora',
    outcome: 'right',
    why: '',
  },
  {
    label: 'Dejar que Vigiliner la renueve',
    outcome: 'wrong',
    why: 'Vigiliner muestra lo que está por vencer, pero no compra pólizas ni llama a la aseguradora.',
  },
];

export interface ScreenChoice extends Choice {
  readonly screen: string;
  readonly row: string;
}

export const OPEN_CHOICES: readonly ScreenChoice[] = [
  {
    screen: 'Vencimientos',
    row: 'EJ-101, Póliza de seguro. Vence en 7 días',
    label: 'Registrar renovación',
    outcome: 'right',
    why: '',
  },
  {
    screen: 'Registro',
    row: 'EJ-101, POL-20437. Vence el 15 mar 2027',
    label: 'Editar',
    outcome: 'wrong',
    why: 'Editar cambia la póliza anterior: perderías su número, su costo y sus fechas. Editar es para corregir errores.',
  },
  {
    screen: 'Registro',
    row: 'EJ-101, POL-20437. Vence el 15 mar 2027',
    label: 'Eliminar',
    outcome: 'wrong',
    why: 'Eliminar la quita del registro y la EJ-101 quedaría «Sin registro». La póliza anterior todavía la cubre.',
  },
];

export const CHECK_CHOICES: readonly Choice[] = [
  {
    label: 'Se borró al guardar la nueva',
    outcome: 'wrong',
    why: 'Nada se borró. Vigiliner usa el trámite más reciente para el estado y conserva los demás.',
  },
  {
    label: 'Sigue en el Historial de la unidad, con su costo y su archivo',
    outcome: 'right',
    why: '',
  },
];

/** The paper the insurer sent. */
export const PAPER = {
  reference: 'POL-31882',
  issuer: 'Seguros del Valle',
  doneAt: '2027-03-08',
  expiresAt: '2028-03-15',
  cost: '12400',
  file: 'poliza-EJ-101.pdf',
} as const;

const TYPE_MONTHS = 12;

/** Vigiliner suggests the end date: the day it was done plus the validity of the type. */
export function suggestExpiry(doneAt: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(doneAt)) return '';
  const [year, month, day] = doneAt.split('-').map(Number);
  const months = month - 1 + TYPE_MONTHS;
  const last = new Date(Date.UTC(year, months + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, months, Math.min(day, last))).toISOString().slice(0, 10);
}

export interface PolicyForm {
  readonly doneAt: string;
  readonly expiresAt: string;
  readonly reference: string;
  readonly cost: string;
  readonly attached: boolean;
}

export type FormField = 'doneAt' | 'expiresAt' | 'reference' | 'cost' | 'file';

export interface FormError {
  readonly field: FormField;
  readonly text: string;
}

const plain = (text: string) => text.replaceAll(/[\s,$]/g, '');

/** What is wrong with the form, or null. The first ones are the checks of Vigiliner itself. */
export function formError(form: PolicyForm): FormError | null {
  const { doneAt, expiresAt, reference, cost, attached } = form;
  if (!doneAt) return { field: 'doneAt', text: 'La fecha de realización es obligatoria' };
  if (expiresAt && expiresAt < doneAt) {
    return {
      field: 'expiresAt',
      text: 'El vencimiento no puede ser anterior a la realización',
    };
  }
  if (doneAt !== PAPER.doneAt) {
    return { field: 'doneAt', text: 'La póliza se emitió el 8 de marzo de 2027.' };
  }
  if (expiresAt === suggestExpiry(doneAt)) {
    return {
      field: 'expiresAt',
      text: 'Esa fecha es una sugerencia: un año desde hoy. La póliza cubre hasta otro día. Manda el papel.',
    };
  }
  if (expiresAt !== PAPER.expiresAt) {
    return { field: 'expiresAt', text: 'No es la fecha en que termina la póliza. Compárala.' };
  }
  if (reference.trim().toUpperCase() !== PAPER.reference) {
    return {
      field: 'reference',
      text: 'Escribe el número de póliza tal como está en el papel. Con él se busca después.',
    };
  }
  if (plain(cost) !== PAPER.cost) {
    return { field: 'cost', text: 'El costo no coincide con el del papel.' };
  }
  if (!attached) {
    return {
      field: 'file',
      text: 'Vigiliner te dejaría guardar sin archivo, pero el día de un choque todos buscarán la póliza. Adjúntala.',
    };
  }
  return null;
}

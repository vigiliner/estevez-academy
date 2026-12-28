/** Someone who opens the Academy, in their own words, and the tasks they most often come for. */
export interface Reader {
  readonly id: string;
  readonly label: string;
  /** Three, so the page keeps its height when the reader changes. */
  readonly tasks: readonly {
    readonly label: string;
    /** `<product slug>-<guide id>`: a guide of a manual (`readers.spec.ts` checks it exists). */
    readonly guideId: string;
  }[];
}

export const READERS: readonly Reader[] = [
  {
    id: 'empleado',
    label: 'Soy empleado',
    tasks: [
      { label: 'Marcar mi entrada y mi salida', guideId: 'odoo-asistencia-marcar-asistencia' },
      { label: 'Pedir vacaciones', guideId: 'odoo-tiempo-personal-pedir-vacaciones' },
      { label: 'Registrar una incapacidad', guideId: 'odoo-tiempo-personal-registrar-incapacidad' },
    ],
  },
  {
    id: 'conductor',
    label: 'Manejo una unidad',
    tasks: [
      { label: 'Reportar una falla', guideId: 'vigiliner-taller-reportar-falla' },
      { label: 'Marcar mi entrada y mi salida', guideId: 'odoo-asistencia-marcar-asistencia' },
      { label: 'Pedir vacaciones', guideId: 'odoo-tiempo-personal-pedir-vacaciones' },
    ],
  },
  {
    id: 'jefe',
    label: 'Tengo gente a cargo',
    tasks: [
      { label: 'Aprobar una ausencia', guideId: 'odoo-tiempo-personal-aprobar-ausencia' },
      { label: 'Pedir que contraten a alguien', guideId: 'odoo-reclutamiento-crear-requisicion' },
      { label: 'Aprobar una contratación', guideId: 'odoo-reclutamiento-aprobar-requisicion' },
    ],
  },
  {
    id: 'monitorista',
    label: 'Vigilo la flota',
    tasks: [
      { label: 'Encontrar una unidad', guideId: 'vigiliner-monitoreo-encontrar-unidad' },
      { label: 'No veo una unidad en el mapa', guideId: 'vigiliner-monitoreo-unidad-no-aparece' },
      { label: 'Atender el reporte de una falla', guideId: 'vigiliner-taller-reporte-a-orden' },
    ],
  },
  {
    id: 'flota',
    label: 'Administro la flota',
    tasks: [
      { label: 'Renovar una póliza', guideId: 'vigiliner-tramites-renovar-poliza' },
      { label: 'Programar mantenimientos', guideId: 'vigiliner-taller-plan-mantenimiento' },
      {
        label: 'Revisar un gasto de combustible',
        guideId: 'vigiliner-combustible-revisar-exceso-combustible',
      },
    ],
  },
  {
    id: 'rh',
    label: 'Trabajo en RH',
    tasks: [
      { label: 'Revisar asistencias', guideId: 'odoo-asistencia-aprobar-asistencia' },
      { label: 'Contratar a un postulante', guideId: 'odoo-reclutamiento-contratar-postulante' },
      { label: 'Dar de baja a un empleado', guideId: 'odoo-empleados-dar-de-baja' },
    ],
  },
];

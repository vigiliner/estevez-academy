import { Product } from '../../../../shared/models/product.model';

/** Módulos de Vigiliner cuyo manual todavía no se escribe (docs/plan-vigiliner.md, etapas 2 a 5). */
const COMING_SOON = {
  familySlug: 'vigiliner',
  status: 'proximamente',
  iconUrl: 'products/vigiliner-icon.png',
  logoUrl: 'products/vigiliner.png',
  logoWidth: 333,
  logoHeight: 351,
  functionalDoc: [],
  technicalDoc: [],
  userManual: [],
} as const;

export const VIGILINER_PROXIMOS: readonly Product[] = [
  {
    ...COMING_SOON,
    slug: 'vigiliner-taller',
    moduleName: 'Taller Mecánico',
    moduleSummary:
      'Del reporte de una falla a la unidad reparada: órdenes de trabajo, requisiciones, refacciones y mantenimientos.',
    moduleIcon: 'wrench',
    moduleStage: 'Reparación',
    moduleStory: {
      time: '11:20',
      title: 'Algo suena mal en los frenos',
      text: 'El conductor reporta la falla desde su celular, sin usuario ni contraseña. El taller la recibe, abre una orden de trabajo y la unidad queda reparada.',
    },
    name: 'Vigiliner · Taller Mecánico',
    shortDescription: 'Reportes de falla, órdenes de trabajo, requisiciones y mantenimientos.',
  },
  {
    ...COMING_SOON,
    slug: 'vigiliner-tramites',
    moduleName: 'Trámites Vehiculares',
    moduleSummary:
      'Los vencimientos de cada unidad y las licencias de los conductores, a la vista antes de que sea tarde.',
    moduleIcon: 'document',
    moduleStage: 'Papeles al día',
    moduleStory: {
      time: '13:05',
      title: 'Un papel está por vencer',
      text: 'El tablero de vencimientos muestra qué trámite de la EJ-101 está por vencer. Se registra la renovación y la unidad circula tranquila.',
    },
    name: 'Vigiliner · Trámites Vehiculares',
    shortDescription: 'Vencimientos, registro de trámites y licencias.',
  },
  {
    ...COMING_SOON,
    slug: 'vigiliner-combustible',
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
  },
  {
    ...COMING_SOON,
    slug: 'vigiliner-administracion',
    moduleName: 'Administración',
    moduleSummary:
      'Empresas, usuarios, perfiles de acceso, dispositivos GPS, líneas y catálogos de toda la plataforma.',
    moduleIcon: 'shield',
    moduleStage: 'Todo bajo control',
    moduleStory: {
      time: '18:30',
      title: 'Vuelve a casa',
      text: 'Detrás de cada kilómetro hay orden: quién puede ver la unidad, qué GPS lleva y qué comandos se le enviaron. Mañana, a ruta otra vez.',
    },
    name: 'Vigiliner · Administración',
    shortDescription: 'Empresas, usuarios, permisos, equipos GPS y catálogos.',
  },
];

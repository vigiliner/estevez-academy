import { Injectable, computed, signal } from '@angular/core';
import {
  CatalogEntry,
  FeaturedGuide,
  MODULE_ICON_PATHS,
  Product,
  ProductFamily,
} from '../../../shared/models/product.model';
import { ODOO_ASISTENCIA } from './content/odoo-asistencia';
import { ODOO_EMPLEADOS } from './content/odoo-empleados';
import { ODOO_RECLUTAMIENTO } from './content/odoo-reclutamiento';
import { ODOO_TIEMPO_PERSONAL } from './content/odoo-tiempo-personal';
import { VIGILINER_ADMINISTRACION } from './content/vigiliner-administracion';
import { VIGILINER_COMBUSTIBLE } from './content/vigiliner-combustible';
import { VIGILINER_MONITOREO } from './content/vigiliner-monitoreo';
import { VIGILINER_TALLER } from './content/vigiliner-taller';
import { VIGILINER_TRAMITES } from './content/vigiliner-tramites';

/**
 * Familias que agrupan varios productos (módulos) en una sola tarjeta del catálogo. Un producto
 * entra en una familia con `familySlug`; el orden de los módulos es el de `PRODUCTS`.
 */
const PRODUCT_FAMILIES: ProductFamily[] = [
  {
    slug: 'vigiliner',
    name: 'Vigiliner',
    shortDescription:
      'El control completo de la flota: dónde está cada unidad, cómo está y cuánto cuesta moverla.',
    tagline: 'Rastreo GPS y gestión de flotillas',
    journeyTitle: 'La historia de una unidad',
    journeyIntro:
      'Sigue a la unidad EJ-101 durante un día: cada parada es un módulo de Vigiliner, con su documentación y su manual por rol.',
    journeyName: 'recorrido de la unidad',
    cover: 'fleet',
    brandColor: '#5b3fd6',
    kicker: 'Rastreo GPS de flotillas',
    iconUrl: 'products/vigiliner-icon.png',
    logoUrl: 'products/vigiliner.png',
    logoWidth: 333,
    logoHeight: 351,
  },
  {
    slug: 'odoo-erp',
    name: 'Odoo ERP',
    shortDescription:
      'Recursos Humanos en Odoo: un manual por módulo, de la contratación al día a día.',
    tagline: 'Odoo 18 Community · desarrollos propios de Estevez.Jor',
    journeyTitle: 'El recorrido del colaborador',
    journeyIntro:
      'Cada módulo cubre una etapa, desde que la persona se postula hasta su día a día, y tiene su propia documentación y un manual por rol.',
    journeyName: 'recorrido del colaborador',
    brandColor: '#714b67',
    kicker: 'Recursos Humanos',
    iconUrl: 'products/odoo-icon.svg',
    logoUrl: 'products/odoo-erp.png',
    logoWidth: 648,
    logoHeight: 228,
  },
];

const PRODUCTS: Product[] = [
  VIGILINER_MONITOREO,
  VIGILINER_TALLER,
  VIGILINER_TRAMITES,
  VIGILINER_COMBUSTIBLE,
  VIGILINER_ADMINISTRACION,
  ODOO_RECLUTAMIENTO,
  ODOO_EMPLEADOS,
  ODOO_ASISTENCIA,
  ODOO_TIEMPO_PERSONAL,
];

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private readonly products = signal<Product[]>(PRODUCTS);
  private readonly families = signal<ProductFamily[]>(PRODUCT_FAMILIES);

  readonly allProducts = this.products.asReadonly();

  /**
   * Primer nivel del catálogo (inicio, listado y sidebar): cada producto suelto y cada familia una
   * sola vez, en el orden en que aparece su primer módulo en `PRODUCTS`.
   */
  readonly catalog = computed<CatalogEntry[]>(() => {
    const entries: CatalogEntry[] = [];
    const familyIndex = new Map<string, number>();

    for (const product of this.products()) {
      const family = product.familySlug ? this.findFamilyBySlug(product.familySlug) : undefined;
      if (!family) {
        entries.push({ kind: 'product', slug: product.slug, product });
        continue;
      }
      const index = familyIndex.get(family.slug);
      if (index === undefined) {
        familyIndex.set(family.slug, entries.length);
        entries.push({ kind: 'family', slug: family.slug, family, modules: [product] });
      } else {
        const entry = entries[index];
        if (entry.kind === 'family') {
          entries[index] = { ...entry, modules: [...entry.modules, product] };
        }
      }
    }

    return entries;
  });

  /**
   * Tareas frecuentes para los accesos rápidos del inicio. Se intercalan por producto (una de
   * cada uno, por turnos) para que ninguno acapare la cinta; cada una lleva el icono de su módulo.
   */
  readonly featuredGuides = computed<FeaturedGuide[]>(() => {
    const perProduct = this.products().map((product) =>
      (product.manualGuides ?? []).flatMap((guide): FeaturedGuide[] =>
        guide.featuredLabel
          ? [
              {
                id: `${product.slug}-${guide.id}`,
                label: guide.featuredLabel,
                title: guide.title,
                productLabel: product.moduleName ?? product.name,
                routerLink: ['/productos', product.slug, 'manual'],
                fragment: `guia-${guide.id}`,
                iconPath: product.moduleIcon ? MODULE_ICON_PATHS[product.moduleIcon] : undefined,
                iconUrl: product.moduleIcon ? undefined : product.iconUrl,
                familySlug: product.familySlug,
              },
            ]
          : [],
      ),
    );
    const rounds = Math.max(0, ...perProduct.map((guides) => guides.length));
    return Array.from({ length: rounds }, (_, round) =>
      perProduct.flatMap((guides) => (guides[round] ? [guides[round]] : [])),
    ).flat();
  });

  findBySlug(slug: string): Product | undefined {
    return this.products().find((product) => product.slug === slug);
  }

  findFamilyBySlug(slug: string): ProductFamily | undefined {
    return this.families().find((family) => family.slug === slug);
  }

  modulesOf(familySlug: string): Product[] {
    return this.products().filter((product) => product.familySlug === familySlug);
  }
}

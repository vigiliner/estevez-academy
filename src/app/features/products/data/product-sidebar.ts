import { CatalogEntry, MODULE_ICON_PATHS, Product } from '../../../shared/models/product.model';
import { SidebarItem, SidebarSwitcher } from '../../../shared/models/sidebar-item.model';
import { ReadingProgressService } from '../../../core/reading-progress/reading-progress.service';
import { normalizeText } from '../../../shared/utils/normalize-text';
import { slugify } from '../../../shared/utils/slugify';

export function docSectionId(prefix: string, title: string): string {
  return `${prefix}-${slugify(title)}`;
}

export const PRODUCT_GROUP_SEPARATOR = ' · ';

/**
 * True when `normalizedTerm` (already run through `normalize()`) equals the product's full name
 * or, for a "Familia · Módulo" product, just its module name — so typing either "Odoo ERP ·
 * Asistencia" or plain "Asistencia" matches the same product.
 */
export function matchesProductName(product: Product, normalizedTerm: string): boolean {
  if (normalizedTerm === normalizeText(product.name)) {
    return true;
  }
  const separatorIndex = product.name.indexOf(PRODUCT_GROUP_SEPARATOR);
  if (separatorIndex === -1) {
    return false;
  }
  const moduleName = product.name.slice(separatorIndex + PRODUCT_GROUP_SEPARATOR.length);
  return normalizedTerm === normalizeText(moduleName);
}

/**
 * Top-level catalog in the sidebar: one plain link per standalone product and one per family
 * (e.g. "Odoo ERP"). A family is a direct link to its page of module cards, not a dropdown —
 * choosing a module happens there, so the sidebar stays short as more modules are added.
 */
export function buildProductListSidebarItems(entries: readonly CatalogEntry[]): SidebarItem[] {
  return entries.flatMap((entry): SidebarItem[] => {
    if (entry.kind === 'family') {
      const count = entry.modules.length;
      return [
        {
          label: entry.family.name,
          routerLink: ['/productos', entry.slug],
          icon: 'package',
          subtitle: entry.family.kicker ?? `${count} ${count === 1 ? 'módulo' : 'módulos'}`,
          iconUrl: entry.family.iconUrl,
        },
      ];
    }
    if (entry.product.status === 'proximamente') {
      return [];
    }
    return [
      {
        label: entry.product.name,
        routerLink: ['/productos', entry.slug],
        icon: 'package',
        subtitle: entry.product.kicker,
        iconUrl: entry.product.iconUrl,
      },
    ];
  });
}

/**
 * Slug of the catalog card a search term points at: the product itself, or — for a module like
 * "Asistencia" — the family card that contains it, since modules have no card of their own there.
 */
export function findCatalogSlugForTerm(
  entries: readonly CatalogEntry[],
  normalizedTerm: string,
): string | null {
  if (!normalizedTerm) {
    return null;
  }
  for (const entry of entries) {
    if (entry.kind === 'product' && matchesProductName(entry.product, normalizedTerm)) {
      return entry.slug;
    }
    if (
      entry.kind === 'family' &&
      (normalizeText(entry.family.name) === normalizedTerm ||
        entry.modules.some((module) => matchesProductName(module, normalizedTerm)))
    ) {
      return entry.slug;
    }
  }
  return null;
}

export function buildProductSidebarItems(product: Product): SidebarItem[] {
  const detailLink = ['/productos', product.slug];
  const items: SidebarItem[] = [];

  if (product.functionalDoc.length) {
    items.push({
      label: 'Documentación funcional',
      icon: 'book-open',
      collapsible: true,
      children: product.functionalDoc.map((section, index) => ({
        label: section.title,
        routerLink: detailLink,
        fragment: docSectionId('func', section.title),
        marker: `${index + 1}`,
      })),
    });
  }

  if (product.technicalDoc.length) {
    items.push({
      label: 'Documentación técnica',
      icon: 'code',
      collapsible: true,
      children: product.technicalDoc.map((section, index) => ({
        label: section.title,
        routerLink: detailLink,
        fragment: docSectionId('tec', section.title),
        marker: `${index + 1}`,
      })),
    });
  }

  if (product.userManual.length) {
    const manualLink = [...detailLink, 'manual'];
    const children: SidebarItem[] = [
      {
        label: 'Matriz de capacidades',
        routerLink: manualLink,
        fragment: 'resumen',
        glyph: 'squares',
      },
    ];

    if (product.manualCommonSteps?.length) {
      children.push(
        ...product.manualCommonSteps.map((step, index) => ({
          label: step.title,
          routerLink: manualLink,
          fragment: `comun-${slugify(step.title)}`,
          marker: `${index + 1}`,
          heading: index === 0 ? 'Para todos los roles' : undefined,
        })),
      );
    }

    children.push(
      ...product.userManual.map((role, index) => ({
        label: role.name,
        routerLink: manualLink,
        fragment: `rol-${role.id}`,
        glyph: 'user' as const,
        heading: index === 0 ? 'Por rol' : undefined,
      })),
    );

    if (product.manualGuides?.length) {
      children.push(
        ...product.manualGuides.map((guide, index) => ({
          label: guide.title,
          routerLink: manualLink,
          fragment: `guia-${guide.id}`,
          glyph: 'bolt' as const,
          heading: index === 0 ? 'Guías paso a paso' : undefined,
        })),
      );
    }

    items.push({ label: 'Manual de usuario', icon: 'academic-cap', collapsible: true, children });
  }

  return items;
}

/**
 * Module switcher for a family module's pages: one tile per module of the family, in journey
 * order, linking to the same page (documentation or manual) of each sibling. Standalone products
 * get none.
 */
export function buildModuleSwitcher(
  product: Product,
  modules: readonly Product[],
  page: 'detail' | 'manual',
): SidebarSwitcher | undefined {
  if (!product.familySlug || modules.length < 2) {
    return undefined;
  }
  return {
    label: 'Módulos del recorrido',
    familySlug: product.familySlug,
    items: modules.map((module, index) => ({
      label: `Etapa ${index + 1}: ${module.moduleName ?? module.name}`,
      routerLink:
        page === 'manual' && module.userManual.length
          ? ['/productos', module.slug, 'manual']
          : ['/productos', module.slug],
      iconPath: module.moduleIcon ? MODULE_ICON_PATHS[module.moduleIcon] : '',
      active: module.slug === product.slug,
    })),
  };
}

/**
 * Reading-progress keys of every section a product has in the sidebar (docs and manual), so a card
 * can show how much of that product the reader has already read.
 */
export function productSectionKeys(product: Product): string[] {
  return buildProductSidebarItems(product).flatMap((group) =>
    (group.children ?? []).flatMap((child) =>
      child.fragment && child.routerLink
        ? [ReadingProgressService.sectionKey(child.routerLink, child.fragment)]
        : [],
    ),
  );
}

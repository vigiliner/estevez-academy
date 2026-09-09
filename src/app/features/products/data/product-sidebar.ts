import { Product } from '../../../shared/models/product.model';
import { SidebarItem } from '../../../shared/models/sidebar-item.model';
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
 * Groups products that share a "Familia · Módulo" name (e.g. "Odoo ERP · Empleados") under one
 * collapsible-looking parent, so the sidebar shows the short module name instead of the full,
 * often-truncated product name. Products without the separator stay as flat top-level items.
 */
export function buildProductListSidebarItems(products: readonly Product[]): SidebarItem[] {
  const items: SidebarItem[] = [];
  const groupIndexByName = new Map<string, number>();

  for (const product of products.filter((product) => product.status !== 'proximamente')) {
    const separatorIndex = product.name.indexOf(PRODUCT_GROUP_SEPARATOR);
    if (separatorIndex === -1) {
      items.push({ label: product.name, routerLink: ['/productos', product.slug], icon: 'package' });
      continue;
    }

    const groupName = product.name.slice(0, separatorIndex);
    const moduleLabel = product.name.slice(separatorIndex + PRODUCT_GROUP_SEPARATOR.length);
    const child: SidebarItem = { label: moduleLabel, routerLink: ['/productos', product.slug] };

    const existingIndex = groupIndexByName.get(groupName);
    if (existingIndex === undefined) {
      groupIndexByName.set(groupName, items.length);
      items.push({ label: groupName, icon: 'package', collapsible: true, children: [child] });
    } else {
      const group = items[existingIndex];
      items[existingIndex] = { ...group, children: [...(group.children ?? []), child] };
    }
  }

  return items;
}

export function buildProductSidebarItems(product: Product): SidebarItem[] {
  const detailLink = ['/productos', product.slug];
  const items: SidebarItem[] = [];

  if (product.functionalDoc.length) {
    items.push({
      label: 'Documentación funcional',
      icon: 'book-open',
      children: product.functionalDoc.map((section) => ({
        label: section.title,
        routerLink: detailLink,
        fragment: docSectionId('func', section.title),
      })),
    });
  }

  if (product.technicalDoc.length) {
    items.push({
      label: 'Documentación técnica',
      icon: 'code',
      children: product.technicalDoc.map((section) => ({
        label: section.title,
        routerLink: detailLink,
        fragment: docSectionId('tec', section.title),
      })),
    });
  }

  if (product.userManual.length) {
    const manualLink = [...detailLink, 'manual'];
    const children: SidebarItem[] = [{ label: 'Matriz de capacidades', routerLink: manualLink, fragment: 'resumen' }];

    if (product.manualCommonSteps?.length) {
      children.push(
        ...product.manualCommonSteps.map((step) => ({
          label: step.title,
          routerLink: manualLink,
          fragment: `comun-${slugify(step.title)}`,
        })),
      );
    }

    children.push(
      ...product.userManual.map((role) => ({
        label: role.name,
        routerLink: manualLink,
        fragment: `rol-${role.id}`,
      })),
    );

    if (product.manualGuides?.length) {
      children.push(
        ...product.manualGuides.map((guide) => ({
          label: guide.title,
          routerLink: manualLink,
          fragment: `guia-${guide.id}`,
        })),
      );
    }

    items.push({ label: 'Manual de usuario', icon: 'users', children });
  }

  return items;
}

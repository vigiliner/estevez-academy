import { Injectable, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { ProductsService } from '../../../features/products/data/products.service';
import { Breadcrumb } from '../../../shared/models/breadcrumb.model';
import { SidebarService } from '../sidebar/sidebar.service';

interface RouteBreadcrumbData {
  readonly breadcrumb?: string;
  readonly breadcrumbParam?: string;
}

const HOME_CRUMB: Breadcrumb = { label: 'Academy', routerLink: ['/'] };
const SITE_NAME = 'Estevez Academy';

function toRouterLink(segments: readonly string[]): string[] {
  return segments.length ? ['/' + segments[0], ...segments.slice(1)] : ['/'];
}

/**
 * Builds the breadcrumb trail from two sources: the matched route tree (`data.breadcrumb` /
 * `data.breadcrumbParam` on each route config) for page-level crumbs, and the sidebar's active
 * scroll-spy fragment for the section/subsection levels — since those are anchors within a page,
 * not separate routes. Neither source is hand-written per page, so new products or doc sections
 * pick up breadcrumbs automatically.
 */
@Injectable({ providedIn: 'root' })
export class BreadcrumbService {
  private readonly router = inject(Router);
  private readonly sidebarService = inject(SidebarService);
  private readonly productsService = inject(ProductsService);

  private readonly navigationEnd = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
    ),
    { initialValue: null },
  );

  private readonly routeCrumbs = computed<Breadcrumb[]>(() => {
    this.navigationEnd();
    return this.buildRouteCrumbs(this.router.routerState.snapshot.root, []);
  });

  private readonly sectionCrumbs = computed<Breadcrumb[]>(() => {
    const fragment = this.sidebarService.activeFragment();
    if (!fragment) {
      return [];
    }
    for (const group of this.sidebarService.items()) {
      const child = group.children?.find((item) => item.fragment === fragment);
      if (child && group.children?.length) {
        const [firstChild] = group.children;
        return [
          {
            label: group.label,
            routerLink: firstChild.routerLink,
            fragment: firstChild.fragment,
            section: true,
          },
          {
            label: child.label,
            routerLink: child.routerLink,
            fragment: child.fragment,
            section: true,
          },
        ];
      }
    }
    return [];
  });

  readonly visible = computed(() => this.routeCrumbs().length > 0);

  /**
   * Browser tab title, most specific first ("Manual de usuario · Empleados · Odoo ERP — Estevez
   * Academy"): every page gets its own (WCAG 2.4.2) and open tabs can be told apart. Built from the
   * route only, not the section being read, so it does not change while scrolling.
   */
  readonly pageTitle = computed(() => {
    const labels = this.routeCrumbs().map((crumb) => crumb.label);
    labels.reverse();
    return labels.length ? `${labels.join(' · ')} — ${SITE_NAME}` : SITE_NAME;
  });

  readonly crumbs = computed<Breadcrumb[]>(() => {
    const route = this.routeCrumbs();
    const section = this.sectionCrumbs();
    const lastRouteLabel = route.at(-1)?.label;
    const filteredSection =
      section.length && section[0].label === lastRouteLabel ? section.slice(1) : section;
    return [HOME_CRUMB, ...route, ...filteredSection];
  });

  private buildRouteCrumbs(
    snapshot: ActivatedRouteSnapshot,
    parentPath: readonly string[],
  ): Breadcrumb[] {
    const accumulatedPath = [...parentPath, ...snapshot.url.map((segment) => segment.path)];
    // `snapshot.data` merges in the parent's data under `paramsInheritanceStrategy: 'always'`, which
    // would re-add the parent's crumb on every childless route. `routeConfig.data` is this route's own.
    const data = (snapshot.routeConfig?.data ?? {}) as RouteBreadcrumbData;
    const crumbs: Breadcrumb[] = [];

    if (data.breadcrumb) {
      crumbs.push({ label: data.breadcrumb, routerLink: toRouterLink(accumulatedPath) });
    } else if (data.breadcrumbParam) {
      crumbs.push(
        ...this.resolveParamCrumbs(snapshot.paramMap.get(data.breadcrumbParam), accumulatedPath),
      );
    }

    for (const child of snapshot.children) {
      crumbs.push(...this.buildRouteCrumbs(child, accumulatedPath));
    }

    return crumbs;
  }

  /**
   * Resolves a slug param to its crumb(s): a family gets its own name; a module of a family gets
   * the family crumb first (linking back to its module cards) and then its short module name.
   */
  private resolveParamCrumbs(slug: string | null, path: readonly string[]): Breadcrumb[] {
    if (!slug) {
      return [];
    }
    const link = toRouterLink(path);
    const family = this.productsService.findFamilyBySlug(slug);
    if (family) {
      return [{ label: family.name, routerLink: link }];
    }
    const product = this.productsService.findBySlug(slug);
    const parentFamily = product?.familySlug
      ? this.productsService.findFamilyBySlug(product.familySlug)
      : undefined;
    if (product && parentFamily) {
      return [
        {
          label: parentFamily.name,
          routerLink: toRouterLink([...path.slice(0, -1), parentFamily.slug]),
        },
        { label: product.moduleName ?? product.name, routerLink: link },
      ];
    }
    return [{ label: product?.name ?? slug, routerLink: link }];
  }
}

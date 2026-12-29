import {
  ChangeDetectionStrategy,
  Component,
  afterRenderEffect,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { observeActiveSection } from '../../../core/layout/sidebar/section-scroll-spy';
import { GlossaryScope } from '../../../shared/content/glossary-scope';
import { SidebarService } from '../../../core/layout/sidebar/sidebar.service';
import { SearchService } from '../../../core/search/search.service';
import { HighlightPipe } from '../../../shared/pipes/highlight.pipe';
import type { ManualRole, ScreenshotSelection } from '../../../shared/models/product.model';
import { normalizeText } from '../../../shared/utils/normalize-text';
import { ImageLightbox } from '../../../shared/ui/image-lightbox/image-lightbox';
import { DocContent } from '../../../shared/ui/doc-content/doc-content';
import { CapabilityMatrix } from '../../../shared/ui/capability-matrix/capability-matrix';
import { CopyLink } from '../../../shared/ui/copy-link/copy-link';
import { ManualStepList } from '../../../shared/ui/manual-step-list/manual-step-list';
import { PageHero } from '../../../shared/ui/page-hero/page-hero';
import { ProductNotFound } from '../../../shared/ui/product-not-found/product-not-found';
import { ScreenshotBlock } from '../../../shared/ui/screenshot-block/screenshot-block';
import { slugify } from '../../../shared/utils/slugify';
import { DOC_PAGE_CONTAINER } from '../../../shared/ui/doc-layout/doc-layout';
import { buildModuleSwitcher, buildProductSidebarItems } from '../data/product-sidebar';
import type { SidebarItem } from '../../../shared/models/sidebar-item.model';
import { MyRoleService } from '../data/my-role.service';
import { ProductsService } from '../data/products.service';
import { isGuideFor } from '../data/role-guides';
import { ModuleCelebration } from '../module-celebration';

@Component({
  selector: 'app-product-manual',
  imports: [
    RouterLink,
    HighlightPipe,
    ImageLightbox,
    ScreenshotBlock,
    ManualStepList,
    ProductNotFound,
    PageHero,
    DocContent,
    CapabilityMatrix,
    CopyLink,
    ModuleCelebration,
  ],
  templateUrl: './product-manual.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: GlossaryScope, useExisting: forwardRef(() => ProductManual) }],
})
export class ProductManual implements GlossaryScope {
  private readonly productsService = inject(ProductsService);
  private readonly sidebarService = inject(SidebarService);
  private readonly myRoleService = inject(MyRoleService);
  private readonly document = inject(DOCUMENT);
  protected readonly searchService = inject(SearchService);

  readonly slug = input.required<string>();
  /**
   * `?rol=<id>`: the link says who is reading (the «Manual» button of Vigiliner), so the manual
   * opens with only their part. Same as pressing their role: «Ver todo» brings the rest back.
   */
  readonly rol = input<string>();

  protected readonly product = computed(() => this.productsService.findBySlug(this.slug()));
  readonly glossaryFamily = computed(() => this.product()?.familySlug);

  protected readonly lightboxSelection = signal<ScreenshotSelection | null>(null);

  /** The reader's role in this manual ("¿Cuál es tu rol?"), if they picked one. */
  protected readonly myRole = computed(() => {
    const product = this.product();
    return product ? this.myRoleService.roleOf(product) : undefined;
  });

  /** Where the link that opened the page (or the last one followed inside it) points to. */
  private readonly fragment = toSignal(inject(ActivatedRoute).fragment, { initialValue: null });
  /** The link the reader had already followed when they picked a role: it no longer counts. */
  private readonly settledFragment = signal<string | null>(null);

  /**
   * The only role shown, or none when the whole manual is. A link to something of another role
   * (a search result, one sent by a colleague) opens the whole manual: it must never lead nowhere.
   */
  protected readonly onlyRole = computed(() => {
    const role = this.myRole();
    const fragment = this.fragment();
    if ((this.product()?.userManual.length ?? 0) < 2) {
      return undefined;
    }
    if (!role || !fragment || fragment === this.settledFragment()) {
      return role;
    }
    return this.isElsewhere(fragment, role) ? undefined : role;
  });
  protected readonly roles = computed(() => {
    const only = this.onlyRole();
    return only ? [only] : (this.product()?.userManual ?? []);
  });
  protected readonly guides = computed(() => {
    const only = this.onlyRole();
    const { manualGuides = [], userManual = [] } = this.product() ?? {};
    return only
      ? manualGuides.filter((guide) => isGuideFor(guide, only, userManual))
      : manualGuides;
  });

  /**
   * Their column in the capability matrix. Columns use short names ("Recursos Humanos" for
   * "Recursos Humanos: empleados", "Super Admin" for "Super Administrador"), so they are matched by
   * the first word; no match just means no column is marked.
   */
  protected readonly myColumn = computed(() => {
    const role = this.myRole();
    const columns = this.product()?.manualOverview?.roleColumns ?? [];
    if (!role) {
      return -1;
    }
    const firstWord = (text: string) => normalizeText(text).split(/[\s:(]+/)[0];
    return columns.findIndex((column) => firstWord(column) === firstWord(role.name));
  });
  /** Captures are being loaded before the print dialog opens. */
  protected readonly preparingPrint = signal(false);

  protected readonly docContainer = DOC_PAGE_CONTAINER;

  /** Window-bar title for this product's screenshots, e.g. "Odoo ERP › Reclutamiento". */
  protected readonly screenshotTitle = computed(() => {
    const product = this.product();
    if (!product) {
      return '';
    }
    const family = product.familySlug
      ? this.productsService.findFamilyBySlug(product.familySlug)
      : undefined;
    return family ? `${family.name} › ${product.moduleName ?? product.name}` : product.name;
  });

  private readonly sectionIds = computed(() => {
    const product = this.product();
    if (!product) return [];
    const commonIds = (product.manualCommonSteps ?? []).map(
      (step) => `comun-${slugify(step.title)}`,
    );
    const roleIds = this.roles().map((role) => `rol-${role.id}`);
    const guideIds = this.guides().map((guide) => `guia-${guide.id}`);
    return ['resumen', ...commonIds, ...roleIds, ...guideIds];
  });

  constructor() {
    effect(() => {
      const product = this.product();
      const role = product?.userManual.find(({ id }) => id === this.rol());
      if (product && role) {
        untracked(() => this.myRoleService.choose(product, role));
      }
    });

    effect(() => {
      const product = this.product();
      const family = product?.familySlug;
      const myRoleFragment = this.myRole() ? `rol-${this.myRole()!.id}` : null;
      this.sidebarService.setItems(
        product
          ? markMyRole(
              buildProductSidebarItems({
                ...product,
                userManual: this.roles(),
                manualGuides: this.guides(),
              }),
              myRoleFragment,
            )
          : [],
        product?.name,
        product && family
          ? buildModuleSwitcher(product, this.productsService.modulesOf(family), 'manual')
          : undefined,
      );
    });

    afterRenderEffect((onCleanup) => {
      observeActiveSection(
        this.document,
        this.sectionIds(),
        (id) => this.sidebarService.setActiveFragment(id),
        onCleanup,
      );
    });
  }

  /**
   * Prints the whole manual (or saves it as PDF). Captures load as the reader scrolls, so the ones
   * further down would print blank: load them all first, waiting at most 15 s on a slow network.
   */
  protected async print(): Promise<void> {
    this.preparingPrint.set(true);
    const images = Array.from(this.document.querySelectorAll<HTMLImageElement>('main img'));
    for (const image of images) {
      image.loading = 'eager';
    }
    const allLoaded = Promise.all(
      images.map((image) =>
        image.complete && image.naturalWidth
          ? Promise.resolve()
          : image.decode().catch(() => undefined),
      ),
    );
    await Promise.race([allLoaded, new Promise((resolve) => setTimeout(resolve, 15000))]);
    this.preparingPrint.set(false);
    window.print();
  }

  protected showAll(): void {
    this.chooseRole(null);
  }

  /** The link leads to another role, or to a guide that is not for this one. */
  private isElsewhere(fragment: string, role: ManualRole): boolean {
    const { manualGuides = [], userManual = [] } = this.product() ?? {};
    const guide = manualGuides.find(({ id }) => fragment === `guia-${id}`);
    if (guide) {
      return !isGuideFor(guide, role, userManual);
    }
    // The longest match, so that "rol-jefe-de-taller" is not taken for "rol-jefe".
    const owner = userManual
      .filter(({ id }) => fragment === `rol-${id}` || fragment.startsWith(`rol-${id}-`))
      .reduce<ManualRole | null>((a, b) => (a && a.id.length > b.id.length ? a : b), null);
    return owner !== null && owner.id !== role.id;
  }

  protected chooseRole(role: ManualRole | null): void {
    const product = this.product();
    this.settledFragment.set(this.fragment());
    if (product) {
      this.myRoleService.choose(product, role);
    }
  }

  protected openLightbox(selection: ScreenshotSelection): void {
    this.lightboxSelection.set(selection);
  }

  protected closeLightbox(): void {
    this.lightboxSelection.set(null);
  }
}

/** Tags the reader's own role in the sidebar's "Por rol" list. */
function markMyRole(items: SidebarItem[], fragment: string | null): SidebarItem[] {
  if (!fragment) {
    return items;
  }
  return items.map((group) => ({
    ...group,
    children: group.children?.map((child) =>
      child.fragment === fragment ? { ...child, tag: 'Tu rol' } : child,
    ),
  }));
}

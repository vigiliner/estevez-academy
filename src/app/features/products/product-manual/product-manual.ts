import {
  ChangeDetectionStrategy,
  Component,
  afterRenderEffect,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { RouterLink } from '@angular/router';
import { observeActiveSection } from '../../../core/layout/sidebar/section-scroll-spy';
import { SidebarService } from '../../../core/layout/sidebar/sidebar.service';
import { SearchService } from '../../../core/search/search.service';
import { HighlightPipe } from '../../../shared/pipes/highlight.pipe';
import type { ScreenshotSelection } from '../../../shared/models/product.model';
import { ImageLightbox } from '../../../shared/ui/image-lightbox/image-lightbox';
import { DocContent } from '../../../shared/ui/doc-content/doc-content';
import { CapabilityMatrix } from '../../../shared/ui/capability-matrix/capability-matrix';
import { ManualStepList } from '../../../shared/ui/manual-step-list/manual-step-list';
import { PageHero } from '../../../shared/ui/page-hero/page-hero';
import { ProductNotFound } from '../../../shared/ui/product-not-found/product-not-found';
import { ScreenshotBlock } from '../../../shared/ui/screenshot-block/screenshot-block';
import { slugify } from '../../../shared/utils/slugify';
import { DOC_PAGE_CONTAINER } from '../../../shared/ui/doc-layout/doc-layout';
import { buildModuleSwitcher, buildProductSidebarItems } from '../data/product-sidebar';
import { ProductsService } from '../data/products.service';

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
  ],
  templateUrl: './product-manual.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductManual {
  private readonly productsService = inject(ProductsService);
  private readonly sidebarService = inject(SidebarService);
  private readonly document = inject(DOCUMENT);
  protected readonly searchService = inject(SearchService);

  readonly slug = input.required<string>();

  protected readonly product = computed(() => this.productsService.findBySlug(this.slug()));

  protected readonly lightboxSelection = signal<ScreenshotSelection | null>(null);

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
    const roleIds = product.userManual.map((role) => `rol-${role.id}`);
    const guideIds = (product.manualGuides ?? []).map((guide) => `guia-${guide.id}`);
    return ['resumen', ...commonIds, ...roleIds, ...guideIds];
  });

  constructor() {
    effect(() => {
      const product = this.product();
      const family = product?.familySlug;
      this.sidebarService.setItems(
        product ? buildProductSidebarItems(product) : [],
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

  protected openLightbox(selection: ScreenshotSelection): void {
    this.lightboxSelection.set(selection);
  }

  protected closeLightbox(): void {
    this.lightboxSelection.set(null);
  }
}

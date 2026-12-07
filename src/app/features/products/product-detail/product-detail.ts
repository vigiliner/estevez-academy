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
import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { observeActiveSection } from '../../../core/layout/sidebar/section-scroll-spy';
import { SidebarService } from '../../../core/layout/sidebar/sidebar.service';
import { SearchService } from '../../../core/search/search.service';
import { HighlightPipe } from '../../../shared/pipes/highlight.pipe';
import {
  MODULE_ICON_PATHS,
  PRODUCT_STATUS_BADGE_CLASSES,
  PRODUCT_STATUS_LABELS,
  type ScreenshotSelection,
} from '../../../shared/models/product.model';
import { PageHero } from '../../../shared/ui/page-hero/page-hero';
import { JourneyPager } from './journey-pager';
import { DocContent } from '../../../shared/ui/doc-content/doc-content';
import { CopyLink } from '../../../shared/ui/copy-link/copy-link';
import { ImageLightbox } from '../../../shared/ui/image-lightbox/image-lightbox';
import { ProductNotFound } from '../../../shared/ui/product-not-found/product-not-found';
import { ScreenshotBlock } from '../../../shared/ui/screenshot-block/screenshot-block';
import { StatusList } from '../../../shared/ui/status-list/status-list';
import { DOC_PAGE_CONTAINER } from '../../../shared/ui/doc-layout/doc-layout';
import {
  buildModuleSwitcher,
  buildProductSidebarItems,
  docSectionId,
} from '../data/product-sidebar';
import { ProductsService } from '../data/products.service';
import { ModuleCelebration } from '../module-celebration';

@Component({
  selector: 'app-product-detail',
  imports: [
    RouterLink,
    NgOptimizedImage,
    HighlightPipe,
    ImageLightbox,
    ScreenshotBlock,
    ProductNotFound,
    StatusList,
    PageHero,
    JourneyPager,
    DocContent,
    CopyLink,
    ModuleCelebration,
  ],
  templateUrl: './product-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDetail {
  private readonly productsService = inject(ProductsService);
  private readonly sidebarService = inject(SidebarService);
  private readonly document = inject(DOCUMENT);
  protected readonly searchService = inject(SearchService);

  readonly slug = input.required<string>();

  protected readonly product = computed(() => this.productsService.findBySlug(this.slug()));

  protected readonly lightboxSelection = signal<ScreenshotSelection | null>(null);
  protected readonly statusLabel = computed(() => {
    const product = this.product();
    return product ? (product.statusLabel ?? PRODUCT_STATUS_LABELS[product.status]) : '';
  });
  protected readonly badgeClasses = computed(() => {
    const product = this.product();
    return product ? PRODUCT_STATUS_BADGE_CLASSES[product.status] : '';
  });
  protected readonly sectionId = docSectionId;
  protected readonly docContainer = DOC_PAGE_CONTAINER;

  /** Square icon path for a family module's gradient tile (empty for standalone products). */
  protected readonly moduleIconPath = computed(() => {
    const icon = this.product()?.moduleIcon;
    return icon ? MODULE_ICON_PATHS[icon] : '';
  });

  /** The family this product is a module of (e.g. Odoo ERP), if any — drives the journey pager. */
  protected readonly family = computed(() => {
    const slug = this.product()?.familySlug;
    return slug ? this.productsService.findFamilyBySlug(slug) : undefined;
  });
  /** Window-bar title for this product's screenshots, e.g. "Odoo ERP › Reclutamiento". */
  protected readonly screenshotTitle = computed(() => {
    const product = this.product();
    const family = this.family();
    if (!product) {
      return '';
    }
    return family ? `${family.name} › ${product.moduleName ?? product.name}` : product.name;
  });
  protected readonly familyModules = computed(() => {
    const slug = this.product()?.familySlug;
    return slug ? this.productsService.modulesOf(slug) : [];
  });

  /** Where this module sits in its family's journey, e.g. "Etapa 2 de 4: Expediente". */
  protected readonly journeyLabel = computed(() => {
    const product = this.product();
    if (!product?.familySlug || !product.moduleStage) {
      return null;
    }
    const modules = this.productsService.modulesOf(product.familySlug);
    const position = modules.findIndex((module) => module.slug === product.slug) + 1;
    return `Etapa ${position} de ${modules.length}: ${product.moduleStage}`;
  });

  protected readonly manualMeta = computed(() => {
    const product = this.product();
    if (!product) {
      return '';
    }
    const roles = product.userManual.length;
    const guides = product.manualGuides?.length ?? 0;
    const parts = [`${roles} ${roles === 1 ? 'rol' : 'roles'}`];
    if (guides) {
      parts.push(`${guides} ${guides === 1 ? 'guía' : 'guías'}`);
    }
    return parts.join(' y ');
  });

  private readonly sectionIds = computed(() => {
    const product = this.product();
    if (!product) {
      return [];
    }
    return [
      ...product.functionalDoc.map((section) => docSectionId('func', section.title)),
      ...product.technicalDoc.map((section) => docSectionId('tec', section.title)),
    ];
  });

  constructor() {
    effect(() => {
      const product = this.product();
      this.sidebarService.setItems(
        product ? buildProductSidebarItems(product) : [],
        product?.name,
        product ? buildModuleSwitcher(product, this.familyModules(), 'detail') : undefined,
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

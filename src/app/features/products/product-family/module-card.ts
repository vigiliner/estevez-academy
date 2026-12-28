import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  MODULE_ICON_PATHS,
  PRODUCT_STATUS_BADGE_CLASSES,
  PRODUCT_STATUS_LABELS,
  Product,
} from '../../../shared/models/product.model';
import { ReadingProgressService } from '../../../core/reading-progress/reading-progress.service';
import { productSectionKeys } from '../data/product-sidebar';

/**
 * One module inside a family page. The module name is the card's main link, stretched over the
 * whole card (`after:absolute after:inset-0`), so clicking anywhere opens its manual, which is what
 * almost everyone needs; "Conócelo" sits above that layer (`relative z-10`) as a second link. Its
 * position in the journey is shown by the rail on the family page, not by the card itself.
 */
@Component({
  selector: 'app-module-card',
  imports: [NgTemplateOutlet, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article
      [attr.data-family]="product().familySlug"
      class="group relative flex h-full flex-col rounded-xl border border-border bg-surface shadow-sm transition duration-200 hover:border-blue-300 hover:shadow-lg motion-safe:hover:-translate-y-1 dark:hover:border-blue-700"
      [class]="compact() ? 'p-3.5' : 'p-5 [@media(max-height:820px)]:p-4'"
    >
      <div class="flex items-start justify-between" [class]="compact() ? 'gap-2' : 'gap-3'">
        <span
          [class]="compact() ? 'size-10 xl:max-[1359px]:size-8' : 'size-10'"
          class="flex shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-(--family-from) to-(--family-to) text-white shadow-sm"
          aria-hidden="true"
        >
          @if (iconPath()) {
            <svg
              class="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
            >
              <path stroke-linecap="round" stroke-linejoin="round" [attr.d]="iconPath()" />
            </svg>
          }
        </span>
        @if (compact()) {
          <h3
            class="mr-auto min-w-0 self-center text-base leading-tight font-semibold xl:max-[1359px]:text-sm text-heading"
          >
            <ng-container [ngTemplateOutlet]="title" />
          </h3>
        }
        <!-- Reading progress sits in the header row's empty corner, so the card keeps its height -->
        @if (!compact()) {
          <ng-container [ngTemplateOutlet]="progress" />
        }
        @if (product().status !== 'disponible') {
          <span
            class="inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
            [class]="badgeClasses()"
          >
            {{ statusLabel() }}
          </span>
        }
      </div>

      @if (!compact()) {
        <h3 class="mt-3 text-base font-semibold text-heading">
          <ng-container [ngTemplateOutlet]="title" />
        </h3>
      }
      <ng-template #progress>
        @if (readPercent() === 100) {
          <span
            class="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-600/15 dark:bg-emerald-950 dark:text-emerald-400 dark:ring-emerald-400/20"
          >
            <svg class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path
                fill-rule="evenodd"
                d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z"
                clip-rule="evenodd"
              />
            </svg>
            Leído
          </span>
        } @else if (readPercent() > 0) {
          <span
            class="ml-auto inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-muted tabular-nums"
          >
            <svg class="h-5 w-5 -rotate-90" viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="10" cy="10" r="7" fill="none" stroke-width="2.5" class="stroke-border" />
              <circle
                cx="10"
                cy="10"
                r="7"
                fill="none"
                stroke-width="2.5"
                stroke-linecap="round"
                class="stroke-emerald-500"
                [attr.stroke-dasharray]="RING_LENGTH"
                [attr.stroke-dashoffset]="RING_LENGTH * (1 - readPercent() / 100)"
              />
            </svg>
            {{ readPercent() }} % leído
          </span>
        }
      </ng-template>
      <ng-template #title>
        <a
          [routerLink]="mainLink()"
          class="group-hover:text-accent after:absolute after:inset-0 after:rounded-xl focus:outline-none focus-visible:after:ring-2 focus-visible:after:ring-blue-600"
        >
          {{ product().moduleName ?? product().name }}
        </a>
      </ng-template>
      <p
        class="text-sm text-body"
        [class]="compact() ? 'mt-2 leading-snug' : 'mt-1 leading-relaxed'"
      >
        {{ product().moduleSummary ?? product().shortDescription }}
      </p>
      <div class="mt-2 flex items-center justify-between gap-2 pb-3">
        <p class="text-xs font-medium text-muted">{{ metaLabel() }}</p>
        @if (compact()) {
          <ng-container [ngTemplateOutlet]="progress" />
        }
      </div>

      <div
        class="mt-auto flex items-center justify-between border-t border-border-subtle pt-3 font-medium"
        [class]="compact() ? 'gap-1 text-[13px]' : 'gap-3 text-sm'"
      >
        <span
          class="inline-flex items-center gap-1 whitespace-nowrap text-accent"
          aria-hidden="true"
        >
          {{ product().userManual.length ? 'Ver manual' : 'Conócelo' }}
          <svg
            class="h-4 w-4 transition-transform duration-200 motion-safe:group-hover:translate-x-1"
            [class]="compact() ? 'xl:max-[1359px]:hidden' : ''"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
            />
          </svg>
        </span>
        @if (product().userManual.length) {
          <a
            [routerLink]="['/productos', product().slug]"
            class="relative z-10 inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 whitespace-nowrap text-body hover:bg-surface-hover hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            [attr.aria-label]="'Conócelo: ' + (product().moduleName ?? product().name)"
          >
            <svg
              class="h-4 w-4"
              [class.xl:hidden]="compact()"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              aria-hidden="true"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
              />
            </svg>
            Conócelo
          </a>
        }
      </div>
    </article>
  `,
})
export class ModuleCard {
  readonly product = input.required<Product>();
  /** The name goes next to the icon, for places where the height counts. */
  readonly compact = input(false);

  /** Circumference of the progress ring (r = 7). */
  protected readonly RING_LENGTH = 2 * Math.PI * 7;

  private readonly readingProgress = inject(ReadingProgressService);
  private readonly sectionKeys = computed(() => productSectionKeys(this.product()));
  /** Share of this module's sections (docs and manual) the reader has read, 0–100. */
  protected readonly readPercent = computed(() => {
    const keys = this.sectionKeys();
    if (!keys.length) {
      return 0;
    }
    const read = this.readingProgress.read();
    return Math.round((keys.filter((key) => read.has(key)).length / keys.length) * 100);
  });

  protected readonly mainLink = computed(() => {
    const { slug, userManual } = this.product();
    return userManual.length ? ['/productos', slug, 'manual'] : ['/productos', slug];
  });
  protected readonly iconPath = computed(() => {
    const icon = this.product().moduleIcon;
    return icon ? MODULE_ICON_PATHS[icon] : '';
  });
  protected readonly statusLabel = computed(
    () => this.product().statusLabel ?? PRODUCT_STATUS_LABELS[this.product().status],
  );
  protected readonly badgeClasses = computed(
    () => PRODUCT_STATUS_BADGE_CLASSES[this.product().status],
  );
  protected readonly metaLabel = computed(() => {
    const roles = this.product().userManual.length;
    const guides = this.product().manualGuides?.length ?? 0;
    const parts = [`${roles} ${roles === 1 ? 'rol' : 'roles'}`];
    if (guides) {
      parts.push(`${guides} ${guides === 1 ? 'guía' : 'guías'}`);
    }
    return parts.join(' y ');
  });
}

import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NgOptimizedImage, NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  Product,
  PRODUCT_STATUS_BADGE_CLASSES,
  PRODUCT_STATUS_LABELS,
} from '../../models/product.model';

@Component({
  selector: 'app-product-card',
  imports: [RouterLink, NgOptimizedImage, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (isComingSoon()) {
      <div
        class="flex h-full flex-col rounded-xl border border-border bg-surface p-5 opacity-60 shadow-sm"
        aria-disabled="true"
      >
        <ng-container [ngTemplateOutlet]="content" />
      </div>
    } @else {
      <a
        [routerLink]="['/productos', product().slug]"
        class="group flex h-full flex-col rounded-xl border border-border bg-surface p-5 shadow-sm border-t-[3px] transition duration-200 hover:border-blue-300 hover:shadow-lg motion-safe:hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:hover:border-blue-700"
        [class.ring-2]="highlighted()"
        [class.ring-accent]="highlighted()"
        [class.border-accent]="highlighted()"
        [style.border-top-color]="highlighted() ? null : product().brandColor"
      >
        <ng-container [ngTemplateOutlet]="content" />
      </a>
    }

    <ng-template #content>
      <span class="flex items-start justify-between gap-3">
        @if (product().logoUrl) {
          <img
            [ngSrc]="product().logoUrl!"
            [width]="product().logoWidth!"
            [height]="product().logoHeight!"
            [alt]="product().name + ' logo'"
            class="h-10 w-auto object-contain"
          />
        } @else {
          <span
            class="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-alt text-subtle"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              class="h-6 w-6"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M21 7.5v9l-9 5.25L3 16.5v-9L12 2.25 21 7.5Zm0 0L12 12.75m0 0L3 7.5m9 5.25v9"
              />
            </svg>
          </span>
        }
        <span
          class="inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
          [class]="badgeClasses()"
        >
          {{ statusLabel() }}
        </span>
      </span>
      <h3 class="mt-3 text-lg font-semibold text-heading group-hover:text-accent">
        {{ product().name }}
      </h3>
      <p class="mt-1 line-clamp-3 pb-4 text-sm text-body">{{ product().shortDescription }}</p>
      @if (!isComingSoon()) {
        <span
          class="mt-auto flex items-center justify-between gap-3 border-t border-border-subtle min-h-12 pt-4 text-sm"
        >
          <span class="text-muted">{{ contentLabel() }}</span>
          <span
            class="inline-flex items-center gap-1 font-medium whitespace-nowrap text-accent"
            aria-hidden="true"
          >
            Ver documentación
            <svg
              class="h-4 w-4 transition-transform duration-200 motion-safe:group-hover:translate-x-1"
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
        </span>
      }
    </ng-template>
  `,
})
export class ProductCard {
  readonly product = input.required<Product>();
  readonly highlighted = input(false);

  protected readonly isComingSoon = computed(() => this.product().status === 'proximamente');
  protected readonly statusLabel = computed(
    () => this.product().statusLabel ?? PRODUCT_STATUS_LABELS[this.product().status],
  );
  protected readonly badgeClasses = computed(
    () => PRODUCT_STATUS_BADGE_CLASSES[this.product().status],
  );
  /** What the user will find inside, e.g. "4 roles y 8 guías" — derived from the content. */
  protected readonly contentLabel = computed(() => {
    const roles = this.product().userManual.length;
    const guides = this.product().manualGuides?.length ?? 0;
    const parts = [];
    if (roles) {
      parts.push(`${roles} ${roles === 1 ? 'rol' : 'roles'}`);
    }
    if (guides) {
      parts.push(`${guides} ${guides === 1 ? 'guía' : 'guías'}`);
    }
    return parts.length ? parts.join(' y ') : 'Documentación funcional y técnica';
  });
}

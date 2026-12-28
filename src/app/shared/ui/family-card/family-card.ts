import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MODULE_ICON_PATHS, Product, ProductFamily } from '../../models/product.model';

/**
 * Catalog card for a product family (e.g. "Odoo ERP"). Same footprint as `ProductCard` so the
 * carousel stays even; what tells it apart is the row of module icon tiles in its footer — the
 * same tiles the user meets on the family page — previewing the modules it opens into.
 */
@Component({
  selector: 'app-family-card',
  imports: [RouterLink, NgOptimizedImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a
      [attr.data-family]="family().slug"
      [routerLink]="['/productos', family().slug]"
      class="group flex h-full flex-col rounded-xl border border-border bg-surface p-5 [@media(max-height:700px)]:p-4 shadow-sm border-t-[3px] transition duration-200 hover:border-blue-300 hover:shadow-lg motion-safe:hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:hover:border-blue-700"
      [class.ring-2]="highlighted()"
      [class.ring-accent]="highlighted()"
      [class.border-accent]="highlighted()"
      [style.border-top-color]="highlighted() ? null : family().brandColor"
    >
      <span class="flex items-start justify-between gap-3">
        <img
          [ngSrc]="family().logoUrl"
          [width]="family().logoWidth"
          [height]="family().logoHeight"
          alt=""
          class="h-10 w-auto object-contain"
        />
        <span
          class="inline-flex shrink-0 items-center rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-medium text-violet-800 dark:bg-violet-950 dark:text-violet-300"
        >
          {{ modulesLabel() }}
        </span>
      </span>

      <span class="mt-3 text-lg font-semibold text-heading group-hover:text-accent">
        {{ family().name }}
      </span>
      <span
        class="mt-1 line-clamp-3 mb-4 [@media(max-height:700px)]:line-clamp-2 [@media(max-height:700px)]:mb-3 text-sm text-body"
        >{{ family().shortDescription }}</span
      >
      <!-- The footer is decorative (icons only): screen readers get the module names here. -->
      <span class="sr-only">{{ modulesText() }}</span>

      <span
        class="mt-auto flex items-center justify-between gap-3 border-t border-border-subtle min-h-12 pt-4"
        aria-hidden="true"
      >
        <span class="flex -space-x-1.5">
          @for (module of modules(); track module.slug) {
            <span
              class="flex h-7 w-7 items-center sm:h-8 sm:w-8 justify-center rounded-lg bg-linear-to-br from-(--family-from) to-(--family-to) text-white ring-2 ring-surface transition-transform duration-200 motion-safe:group-hover:translate-x-(--spread)"
              [style.--spread]="$index * 4 + 'px'"
              [title]="module.moduleName ?? module.name"
            >
              @if (module.moduleIcon) {
                <svg
                  class="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    [attr.d]="iconPath(module)"
                  />
                </svg>
              }
            </span>
          }
        </span>
        <span
          class="inline-flex items-center gap-1 text-sm font-medium whitespace-nowrap text-accent"
        >
          Explorar módulos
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
    </a>
  `,
})
export class FamilyCard {
  readonly family = input.required<ProductFamily>();
  readonly modules = input.required<readonly Product[]>();
  readonly highlighted = input(false);

  protected readonly modulesLabel = computed(() => {
    const count = this.modules().length;
    return `${count} ${count === 1 ? 'módulo' : 'módulos'}`;
  });

  /**
   * Module names for screen readers, inside the link (not an aria-label, which would hide the
   * visible text from the accessible name).
   */
  protected readonly modulesText = computed(() => {
    const names = this.modules().map((module) => module.moduleName ?? module.name);
    return `Módulos: ${names.join(', ')}. Explorar módulos`;
  });

  protected iconPath(module: Product): string {
    return module.moduleIcon ? MODULE_ICON_PATHS[module.moduleIcon] : '';
  }
}

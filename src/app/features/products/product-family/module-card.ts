import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  MODULE_ICON_PATHS,
  PRODUCT_STATUS_BADGE_CLASSES,
  PRODUCT_STATUS_LABELS,
  Product,
} from '../../../shared/models/product.model';

/**
 * One module inside a family page. The module name is the card's main link, stretched over the
 * whole card (`after:absolute after:inset-0`), so clicking anywhere opens its documentation; the
 * "Manual" shortcut sits above that layer (`relative z-10`) as a second, separate link. Its
 * position in the journey is shown by the rail on the family page, not by the card itself.
 */
@Component({
  selector: 'app-module-card',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article
      class="group relative flex h-full flex-col rounded-xl border border-border bg-surface p-5 shadow-sm transition duration-200 hover:border-blue-300 hover:shadow-lg motion-safe:hover:-translate-y-1 dark:hover:border-blue-700"
    >
      <div class="flex items-start justify-between gap-3">
        <span
          class="flex h-10 w-10 items-center justify-center rounded-lg bg-linear-to-br from-[#714B67] to-[#017E84] text-white shadow-sm"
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
        @if (product().status !== 'disponible') {
          <span
            class="inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
            [class]="badgeClasses()"
          >
            {{ statusLabel() }}
          </span>
        }
      </div>

      <h3 class="mt-3 text-base font-semibold text-heading">
        <a
          [routerLink]="['/productos', product().slug]"
          class="group-hover:text-accent after:absolute after:inset-0 after:rounded-xl focus:outline-none focus-visible:after:ring-2 focus-visible:after:ring-blue-600"
        >
          {{ product().moduleName ?? product().name }}
        </a>
      </h3>
      <p class="mt-1 text-sm leading-relaxed text-body">
        {{ product().moduleSummary ?? product().shortDescription }}
      </p>
      <p class="mt-2 pb-4 text-xs font-medium text-muted">{{ metaLabel() }}</p>

      <div
        class="mt-auto flex items-center justify-between gap-3 border-t border-border-subtle pt-3 text-sm font-medium"
      >
        <span
          class="inline-flex items-center gap-1 whitespace-nowrap text-accent"
          aria-hidden="true"
        >
          Documentación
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
        @if (product().userManual.length) {
          <a
            [routerLink]="['/productos', product().slug, 'manual']"
            class="relative z-10 inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 whitespace-nowrap text-body hover:bg-surface-hover hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            [attr.aria-label]="'Manual de usuario de ' + (product().moduleName ?? product().name)"
          >
            <svg
              class="h-4 w-4"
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
            Manual
          </a>
        }
      </div>
    </article>
  `,
})
export class ModuleCard {
  readonly product = input.required<Product>();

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

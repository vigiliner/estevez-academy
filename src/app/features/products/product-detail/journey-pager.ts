import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MODULE_ICON_PATHS, Product, ProductFamily } from '../../../shared/models/product.model';

interface PagerLink {
  readonly direction: 'previous' | 'next';
  readonly caption: string;
  readonly title: string;
  readonly subtitle: string;
  readonly routerLink: readonly string[];
  readonly iconPath: string;
}

/**
 * End-of-page navigation through a family's journey ("Etapa 2 de 4"): a progress bar with one
 * segment per module, plus links to the previous and next stage. At either end of the journey the
 * missing side links back to the family page, so the user is never left at a dead end.
 */
@Component({
  selector: 'app-journey-pager',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav
      [attr.data-family]="family().slug"
      class="mt-14 mb-12 border-t border-border pt-8"
      [attr.aria-label]="'Recorrido de ' + family().name"
    >
      <p class="text-sm font-medium text-muted">
        Etapa {{ position() }} de {{ modules().length }} del
        {{ family().journeyName ?? 'recorrido' }}
      </p>
      <ol class="mt-3 flex gap-1.5" aria-hidden="true">
        @for (module of modules(); track module.slug) {
          <li
            class="h-1.5 flex-1 rounded-full"
            [class]="
              $index + 1 === position()
                ? 'bg-linear-to-r from-(--family-from) to-(--family-to)'
                : $index + 1 < position()
                  ? 'bg-(--family-from)/35 dark:bg-(--family-soft)/40'
                  : 'bg-border'
            "
          ></li>
        }
      </ol>

      <div class="mt-6 grid gap-4 sm:grid-cols-2">
        @for (link of links(); track link.direction) {
          <a
            [routerLink]="link.routerLink"
            class="group flex items-center gap-4 rounded-xl border border-border bg-surface p-4 shadow-sm transition duration-200 hover:border-blue-300 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:hover:border-blue-700"
            [class.flex-row-reverse]="link.direction === 'next'"
            [class.text-right]="link.direction === 'next'"
          >
            <span
              class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-(--family-from) to-(--family-to) text-white shadow-sm transition-transform duration-200 motion-safe:group-hover:scale-105"
              aria-hidden="true"
            >
              <svg
                class="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
              >
                <path stroke-linecap="round" stroke-linejoin="round" [attr.d]="link.iconPath" />
              </svg>
            </span>
            <span class="min-w-0 flex-1">
              <span
                class="flex items-center gap-1 text-xs font-medium text-muted"
                [class.justify-end]="link.direction === 'next'"
              >
                @if (link.direction === 'previous') {
                  <svg
                    class="h-3.5 w-3.5 transition-transform duration-200 motion-safe:group-hover:-translate-x-0.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    aria-hidden="true"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"
                    />
                  </svg>
                }
                {{ link.caption }}
                @if (link.direction === 'next') {
                  <svg
                    class="h-3.5 w-3.5 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    aria-hidden="true"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3"
                    />
                  </svg>
                }
              </span>
              <span
                class="mt-0.5 block font-display text-base font-semibold text-heading group-hover:text-accent"
              >
                {{ link.title }}
              </span>
              <span class="block truncate text-sm text-body">{{ link.subtitle }}</span>
            </span>
          </a>
        }
      </div>
    </nav>
  `,
})
export class JourneyPager {
  readonly family = input.required<ProductFamily>();
  readonly modules = input.required<readonly Product[]>();
  readonly currentSlug = input.required<string>();

  private readonly index = computed(() =>
    this.modules().findIndex((module) => module.slug === this.currentSlug()),
  );
  protected readonly position = computed(() => this.index() + 1);

  protected readonly links = computed<PagerLink[]>(() => {
    const modules = this.modules();
    const index = this.index();
    const familyLink: Omit<PagerLink, 'direction' | 'caption'> = {
      title: 'Recorrido completo',
      subtitle: `Todos los módulos de ${this.family().name}`,
      routerLink: ['/productos', this.family().slug],
      iconPath: MODULE_PATHS_OVERVIEW,
    };
    const toLink = (module: Product, direction: PagerLink['direction']): PagerLink => ({
      direction,
      caption: direction === 'previous' ? 'Etapa anterior' : 'Siguiente etapa',
      title: module.moduleStage ?? module.moduleName ?? module.name,
      subtitle: module.moduleName ?? module.name,
      routerLink: ['/productos', module.slug],
      iconPath: module.moduleIcon ? MODULE_ICON_PATHS[module.moduleIcon] : MODULE_PATHS_OVERVIEW,
    });

    const previous = modules[index - 1];
    const next = modules[index + 1];
    return [
      previous
        ? toLink(previous, 'previous')
        : { ...familyLink, direction: 'previous', caption: 'Volver al inicio del recorrido' },
      next
        ? toLink(next, 'next')
        : { ...familyLink, direction: 'next', caption: 'Recorrido terminado' },
    ];
  });
}

/** Squares-2x2 (Heroicons): the "whole journey" icon for links back to the family page. */
const MODULE_PATHS_OVERVIEW =
  'M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z';

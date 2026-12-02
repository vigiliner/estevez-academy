import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';

interface LogoFacet {
  readonly points: string;
  readonly blue: boolean;
  /** Where the facet flies in from, relative to its final place (in view-box units). */
  readonly dx: number;
  readonly dy: number;
  readonly rotate: number;
  readonly delayMs: number;
}

/**
 * The nine facets of the Estevez.Jor triangle (1 + 3 + 5 rows, the two center ones blue), in the
 * logo image's own 240×179 coordinates so they land exactly over it.
 */
const LOGO_FACETS: readonly LogoFacet[] = [
  { points: '120,22 95,61 145,61', blue: false, dx: 10, dy: -120, rotate: -40, delayMs: 0 },
  { points: '95,61 70,100 120,100', blue: false, dx: -150, dy: -60, rotate: 60, delayMs: 70 },
  { points: '95,61 145,61 120,100', blue: true, dx: 0, dy: -170, rotate: 180, delayMs: 140 },
  { points: '145,61 120,100 170,100', blue: false, dx: 150, dy: -70, rotate: -60, delayMs: 90 },
  { points: '70,100 45,139 95,139', blue: false, dx: -190, dy: 40, rotate: 90, delayMs: 160 },
  { points: '70,100 120,100 95,139', blue: false, dx: -110, dy: 120, rotate: -120, delayMs: 220 },
  { points: '120,100 95,139 145,139', blue: true, dx: 0, dy: 160, rotate: 140, delayMs: 260 },
  { points: '120,100 170,100 145,139', blue: false, dx: 110, dy: 130, rotate: 110, delayMs: 200 },
  { points: '170,100 145,139 195,139', blue: false, dx: 190, dy: 30, rotate: -80, delayMs: 120 },
];

/**
 * The page's one orchestrated moment: the logo's facets fly in and lock into place, then the real
 * logo fades in over them. With reduced motion the overlay is never shown and the logo is static.
 */
@Component({
  selector: 'app-logo-assembly',
  imports: [NgOptimizedImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'relative isolate' },
  template: `
    <div
      aria-hidden="true"
      class="absolute inset-0 -z-10 scale-125 rounded-full bg-brand/25 blur-3xl dark:bg-brand/20"
    ></div>
    <svg
      aria-hidden="true"
      viewBox="0 0 240 179"
      class="animate-logo-overlay-out absolute inset-0 hidden h-full w-full overflow-visible motion-safe:block"
    >
      <defs>
        <linearGradient id="logo-facet-silver" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#f1f4f7" />
          <stop offset="1" stop-color="#9aa6b2" />
        </linearGradient>
      </defs>
      @for (facet of facets; track $index) {
        <polygon
          class="animate-logo-facet"
          [attr.points]="facet.points"
          [attr.fill]="facet.blue ? '#1b9ad6' : 'url(#logo-facet-silver)'"
          [style.--dx.px]="facet.dx"
          [style.--dy.px]="facet.dy"
          [style.--rot.deg]="facet.rotate"
          [style.animation-delay.ms]="facet.delayMs"
        />
      }
    </svg>
    <img
      ngSrc="logo.png"
      width="240"
      height="179"
      priority
      alt="Logo de Estevez.Jor"
      class="animate-logo-in relative w-44 drop-shadow-xl xl:w-52"
    />
  `,
})
export class LogoAssembly {
  protected readonly facets = LOGO_FACETS;
}

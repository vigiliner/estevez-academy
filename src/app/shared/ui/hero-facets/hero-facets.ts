import { ChangeDetectionStrategy, Component, input } from '@angular/core';

interface Facet {
  readonly points: string;
  readonly opacity: number;
  /** Opacity in the spotlight layer: the same facet, lit up under the cursor. */
  readonly litOpacity: number;
  readonly delayMs: number;
}

const VIEW_WIDTH = 1200;
const VIEW_HEIGHT = 420;
const SIDE = 70;
const ROW_HEIGHT = (SIDE * Math.sqrt(3)) / 2;
/** Where the logo sits in the hero (as a fraction of the view box): facets light up from there. */
const ORIGIN = { x: VIEW_WIDTH * 0.84, y: VIEW_HEIGHT * 0.5 };

/** Small deterministic PRNG (mulberry32) so the mosaic is identical on every load. */
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = Math.imul(state + 0x6d2b79f5, 1); // wraps to a signed 32-bit integer
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Low-poly mosaic of triangles — the Estevez.Jor logo is a triangle built from triangles, so the
 * hero background is built the same way. Facets are filled (no outlines, so it never reads as a
 * grid), denser toward the logo on the right and fading out behind the text on the left.
 */
function buildFacets(): Facet[] {
  const random = seededRandom(20261202);
  const facets: Facet[] = [];
  const rows = Math.ceil(VIEW_HEIGHT / ROW_HEIGHT) + 1;
  const columns = Math.ceil(VIEW_WIDTH / (SIDE / 2)) + 2;

  for (let row = 0; row < rows; row++) {
    const top = row * ROW_HEIGHT;
    const bottom = top + ROW_HEIGHT;
    for (let column = -1; column < columns; column++) {
      const left = (column * SIDE) / 2;
      const pointsUp = (row + column) % 2 === 0;
      const vertices = pointsUp
        ? [
            [left + SIDE / 2, top],
            [left, bottom],
            [left + SIDE, bottom],
          ]
        : [
            [left, top],
            [left + SIDE, top],
            [left + SIDE / 2, bottom],
          ];
      const centerX = left + SIDE / 2;
      const centerY = top + ROW_HEIGHT / 2;
      const weight = Math.min(1, Math.max(0, (centerX / VIEW_WIDTH - 0.3) / 0.55));
      const sparkle = random() > 0.9 ? 0.14 : 0;
      const opacity = 0.015 + (random() * 0.13 + sparkle) * weight;
      const distance = Math.hypot(centerX - ORIGIN.x, centerY - ORIGIN.y);

      facets.push({
        points: vertices.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '),
        opacity: Number(opacity.toFixed(3)),
        litOpacity: Number(Math.min(0.55, 0.06 + random() * 0.3 + opacity * 1.5).toFixed(3)),
        delayMs: Math.round(250 + distance * 0.75),
      });
    }
  }
  return facets;
}

const FACETS = buildFacets();

@Component({
  selector: 'app-hero-facets',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'pointer-events-none absolute inset-0 block overflow-hidden',
    'aria-hidden': 'true',
  },
  template: `
    <svg
      class="h-full w-full text-facet"
      [attr.viewBox]="viewBox"
      preserveAspectRatio="xMaxYMid slice"
    >
      @for (facet of facets; track $index) {
        <polygon
          [class.animate-facet-in]="animated()"
          [attr.points]="facet.points"
          fill="currentColor"
          [attr.fill-opacity]="facet.opacity"
          [style.animation-delay.ms]="facet.delayMs"
        />
      }
    </svg>
    <!--
      Spotlight: the same mosaic, brighter, revealed only in a soft circle around the pointer
      (CSS vars --spot-x/--spot-y/--spot-on set by the hero). Hidden on touch and reduced motion.
    -->
    @if (spotlight()) {
      <svg
        class="hero-spotlight absolute inset-0 h-full w-full text-facet"
        [attr.viewBox]="viewBox"
        preserveAspectRatio="xMaxYMid slice"
      >
        @for (facet of facets; track $index) {
          <polygon
            [attr.points]="facet.points"
            fill="currentColor"
            [attr.fill-opacity]="facet.litOpacity"
          />
        }
      </svg>
    }
  `,
})
export class HeroFacets {
  /** Ripple the facets in on load — the home hero's moment; inner pages keep the mosaic still. */
  readonly animated = input(false);
  /** Render the pointer spotlight layer (the host must set --spot-x/--spot-y/--spot-on). */
  readonly spotlight = input(false);

  protected readonly facets = FACETS;
  protected readonly viewBox = `0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`;
}

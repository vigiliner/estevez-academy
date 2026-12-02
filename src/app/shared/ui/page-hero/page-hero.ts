import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { HeroFacets } from '../hero-facets/hero-facets';

/**
 * Header band for inner pages (family, product documentation, user manual) in the same "Facetas"
 * language as the home hero: sky/night gradient and the triangle mosaic, kept still — the
 * assembling logo and the pointer spotlight stay unique to the home page.
 */
@Component({
  selector: 'app-page-hero',
  imports: [HeroFacets],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class:
      'relative isolate block border-b border-border-subtle bg-linear-to-br from-hero via-hero to-hero-edge',
  },
  template: `
    <app-hero-facets />
    <div
      class="relative mx-auto px-4 py-7 [@media(max-height:760px)]:py-5"
      [class.max-w-3xl]="!wide()"
      [class.max-w-6xl]="wide()"
    >
      <ng-content />
    </div>
  `,
})
export class PageHero {
  /** Match the wider max width of pages like the family page. */
  readonly wide = input(false);
}

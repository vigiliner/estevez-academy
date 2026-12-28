import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { SearchService } from '../../../core/search/search.service';
import { DocSection, ScreenshotSelection } from '../../../shared/models/product.model';
import { HighlightPipe } from '../../../shared/pipes/highlight.pipe';
import { CopyLink } from '../../../shared/ui/copy-link/copy-link';
import { DocContent } from '../../../shared/ui/doc-content/doc-content';
import { ScreenshotBlock } from '../../../shared/ui/screenshot-block/screenshot-block';
import { StatusList } from '../../../shared/ui/status-list/status-list';

/** One numbered section of the functional or the technical documentation. */
@Component({
  selector: 'app-doc-section-card',
  imports: [CopyLink, DocContent, HighlightPipe, ScreenshotBlock, StatusList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[id]': 'anchor()',
    class:
      'group/heading relative block scroll-mt-6 rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-6',
  },
  template: `
    <app-copy-link
      class="absolute top-4 right-4 sm:top-5 sm:right-5"
      [fragment]="anchor()"
      [label]="section().title"
    />
    <h3 class="flex items-center gap-3 pr-8 text-base font-semibold text-heading">
      <span
        class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent-muted text-xs font-bold text-accent"
        aria-hidden="true"
      >
        {{ number() }}
      </span>
      <span [innerHTML]="section().title | highlight: searchService.activeTerm()"></span>
    </h3>
    <app-doc-content
      [summary]="section().summary"
      [paragraphs]="section().paragraphs ?? []"
      [items]="section().items ?? []"
      [fields]="section().fields ?? []"
      [fieldsLabel]="section().title"
      [tables]="section().tables ?? []"
      [callouts]="section().callouts ?? []"
    />
    <app-status-list [items]="section().statusItems" />
    <app-screenshot-block
      [screenshots]="section().screenshots"
      [windowTitle]="windowTitle()"
      (opened)="opened.emit($event)"
    />
  `,
})
export class DocSectionCard {
  readonly section = input.required<DocSection>();
  /** The id of the section, which links and the sidebar point to. */
  readonly anchor = input.required<string>();
  readonly number = input.required<number>();
  readonly windowTitle = input('');
  readonly opened = output<ScreenshotSelection>();

  protected readonly searchService = inject(SearchService);
}

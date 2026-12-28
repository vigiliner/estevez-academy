import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import type { FeaturedGuide } from '../../shared/models/product.model';
import { PopularMarquee } from './popular-marquee';
import { READERS, Reader } from './readers';

/**
 * One line in the home hero for someone who does not know what Vigiliner or Odoo are: the ribbon
 * shows the most common tasks, and saying who you are, in plain words, leaves only yours.
 */
@Component({
  selector: 'app-task-finder',
  imports: [PopularMarquee],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col items-center sm:flex-row sm:gap-3' },
  template: `
    <span class="relative shrink-0">
      <select
        aria-label="¿Quién eres?"
        (change)="choose($event)"
        class="field-sizing-content h-10 max-w-full cursor-pointer appearance-none rounded-full border-2 border-blue-600 bg-blue-600 pr-9 pl-4 text-sm font-semibold text-white shadow-md transition-colors duration-150 hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 focus-visible:ring-offset-hero"
      >
        <option value="" class="bg-surface text-heading">
          {{ reader() ? 'Ver todas las tareas' : '¿Quién eres?' }}
        </option>
        @for (option of readers(); track option.id) {
          <option [value]="option.id" class="bg-surface text-heading">{{ option.label }}</option>
        }
      </select>
      <svg
        class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-white"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        aria-hidden="true"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
      </svg>
    </span>
    <app-popular-marquee
      class="w-full min-w-0 sm:flex-1"
      [guides]="shown()"
      [detailed]="!reader()"
    />
  `,
})
export class TaskFinder {
  /** Every guide of the manuals, for the tasks of each reader. */
  readonly guides = input.required<readonly FeaturedGuide[]>();
  /** The ones everybody sees until they say who they are. */
  readonly featured = input.required<readonly FeaturedGuide[]>();

  private readonly chosen = signal('');

  private readonly guideById = computed(
    () => new Map(this.guides().map((guide) => [guide.id, guide])),
  );
  /** Only the readers with something to do here. */
  protected readonly readers = computed(() =>
    READERS.filter((reader) => this.tasksOf(reader).length),
  );
  protected readonly reader = computed(() =>
    this.readers().find((reader) => reader.id === this.chosen()),
  );
  protected readonly shown = computed(() => {
    const reader = this.reader();
    return reader ? this.tasksOf(reader) : this.featured();
  });

  protected choose(event: Event): void {
    this.chosen.set((event.target as HTMLSelectElement).value);
  }

  /** Their guides, named the way they would say it. */
  private tasksOf(reader: Reader): FeaturedGuide[] {
    return reader.tasks.flatMap(({ label, guideId }) => {
      const guide = this.guideById().get(guideId);
      return guide ? [{ ...guide, label }] : [];
    });
  }
}

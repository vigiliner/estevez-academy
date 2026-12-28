import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import type { FeaturedGuide } from '../../shared/models/product.model';
import { READERS, Reader } from './readers';

interface Task {
  readonly label: string;
  readonly guide: FeaturedGuide;
}

/**
 * "¿Qué necesitas hacer?": for someone who does not know what Vigiliner or Odoo are. They say who
 * they are in plain words and get the few tasks they came for, each one a click from its steps.
 */
@Component({
  selector: 'app-task-finder',
  imports: [RouterLink, NgOptimizedImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <h2 id="tareas-heading" class="text-lg font-semibold text-hero-heading">
      ¿Qué necesitas hacer?
    </h2>
    <div
      role="group"
      aria-label="¿Quién eres?"
      class="mt-2 flex flex-wrap justify-center gap-1.5 lg:justify-start"
    >
      @for (option of readers(); track option.id) {
        <button
          type="button"
          [attr.aria-pressed]="option.id === reader()?.id"
          (click)="chosen.set(option.id)"
          class="min-h-8 rounded-full border px-3 py-1 text-[13px] font-medium shadow-sm transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 focus-visible:ring-offset-hero"
          [class]="
            option.id === reader()?.id
              ? 'border-blue-600 bg-blue-600 text-white'
              : 'border-border bg-surface/80 text-heading hover:border-brand hover:text-accent'
          "
        >
          {{ option.label }}
        </button>
      }
    </div>
    <ul class="mt-3 grid gap-2 text-left sm:grid-cols-3" aria-labelledby="tareas-heading">
      @for (task of tasks(); track task.guide.id) {
        <li class="animate-fade-in-up" [style.animation-delay.ms]="$index * 50">
          <a
            [routerLink]="task.guide.routerLink"
            [fragment]="task.guide.fragment"
            class="group flex h-full items-center sm:min-h-19 gap-3 rounded-xl border border-border bg-surface px-3 py-2.5 shadow-sm transition duration-200 hover:border-blue-300 hover:shadow-md motion-safe:hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:hover:border-blue-700"
          >
            @if (task.guide.iconPath) {
              <span
                [attr.data-family]="task.guide.familySlug"
                class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-(--family-from) to-(--family-to) text-white shadow-sm"
                aria-hidden="true"
              >
                <svg
                  class="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    [attr.d]="task.guide.iconPath"
                  />
                </svg>
              </span>
            } @else if (task.guide.iconUrl) {
              <img [ngSrc]="task.guide.iconUrl" width="36" height="36" alt="" class="shrink-0" />
            }
            <span class="min-w-0">
              <span
                class="block text-sm leading-tight font-semibold text-heading group-hover:text-accent"
                >{{ task.label }}</span
              >
              <span class="mt-0.5 block text-xs text-muted">{{ task.guide.productLabel }}</span>
            </span>
          </a>
        </li>
      }
    </ul>
  `,
})
export class TaskFinder {
  readonly guides = input.required<readonly FeaturedGuide[]>();

  protected readonly chosen = signal<string | null>(null);

  private readonly guideById = computed(
    () => new Map(this.guides().map((guide) => [guide.id, guide])),
  );
  /** Only the readers with something to do here. */
  protected readonly readers = computed(() =>
    READERS.filter((reader) => this.tasksOf(reader).length),
  );
  protected readonly reader = computed(
    () => this.readers().find((reader) => reader.id === this.chosen()) ?? this.readers().at(0),
  );
  protected readonly tasks = computed(() => {
    const reader = this.reader();
    return reader ? this.tasksOf(reader) : [];
  });

  private tasksOf(reader: Reader): Task[] {
    return reader.tasks.flatMap(({ label, guideId }) => {
      const guide = this.guideById().get(guideId);
      return guide ? [{ label, guide }] : [];
    });
  }
}

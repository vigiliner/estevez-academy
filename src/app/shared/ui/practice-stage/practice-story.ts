import {
  Directive,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { MAIN_BUTTON, PLAIN_BUTTON, PracticeEnding, PracticeMission } from './practice-ui';

let instances = 0;

/** What every "Practica sin riesgo" does the same way: count mistakes, answer and move the focus. */
@Directive()
export abstract class PracticeStory {
  /** Two roles may show the same practice on one page: each keeps its own ids. */
  protected readonly uid = `relato-${++instances}`;
  protected readonly main = MAIN_BUTTON;
  protected readonly plain = PLAIN_BUTTON;
  protected abstract readonly ending: PracticeEnding;

  /** Decisions that would have cost time, money or safety on a real day. */
  protected readonly slips = signal(0);
  /** What just happened: read aloud by screen readers. */
  protected readonly notice = signal('');

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  protected slip(why: string): void {
    this.slips.update((count) => count + 1);
    this.notice.set(why);
  }

  protected focus(selector: string): void {
    this.onRender(selector, (element) => element.focus());
  }

  protected onRender(selector: string, run: (element: HTMLElement) => void): void {
    afterNextRender(
      () => {
        const element = this.host.nativeElement.querySelector<HTMLElement>(selector);
        if (element) run(element);
      },
      { injector: this.injector },
    );
  }
}

/** A story whose moments are solved one after the other. */
@Directive()
export abstract class StepByStepStory<Id extends string> extends PracticeStory {
  protected abstract readonly missions: readonly PracticeMission<Id>[];

  protected readonly solved = signal(0);
  protected readonly done = computed(() =>
    this.missions.slice(0, this.solved()).map((mission) => mission.id),
  );
  protected readonly mission = computed<PracticeMission<Id> | null>(
    () => this.missions[this.solved()] ?? null,
  );

  protected solve(): void {
    this.notice.set(this.mission()?.learnt ?? '');
    this.solved.update((count) => count + 1);
    this.focus(this.mission() ? '[data-sheet]' : '[data-end]');
  }
}

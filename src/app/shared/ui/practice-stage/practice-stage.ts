import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DOCUMENT,
  ElementRef,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
  effect,
} from '@angular/core';
import { ThemeToggle } from '../theme-toggle/theme-toggle';
import { MAIN_BUTTON, PLAIN_BUTTON, PracticeEnding, PracticeStep } from './practice-ui';

let instances = 0;

/**
 * The place where every "Practica sin riesgo" happens. In the manual it is only a short card with
 * the scene alive; when the reader starts, the card grows into a window that holds everything at
 * once: the scene and the mission on one side, what to do on the other. Closing it keeps the
 * progress, and the card shows it.
 *
 * The practice projects its scene twice (`[preview]` and `[scene]`, both fed by the same state)
 * and its controls (`[panel]`); the story, the steps and the answers are drawn here.
 */
@Component({
  selector: 'app-practice-stage',
  imports: [ThemeToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './practice-stage.html',
  host: { class: 'mt-6 block print:hidden' },
})
export class PracticeStage {
  readonly title = input.required<string>();
  /** One line for the card: what will happen. */
  readonly teaser = input.required<string>();
  /** That nothing here is real. */
  readonly note = input.required<string>();
  readonly steps = input.required<readonly PracticeStep[]>();
  /** Null when the story is over. */
  readonly step = input.required<PracticeStep | null>();
  readonly done = input.required<readonly string[]>();
  readonly ending = input.required<PracticeEnding>();
  readonly slips = input(0);
  /** What just happened: read aloud by screen readers. */
  readonly notice = input('');
  /** The scene takes all the height it can (a map) instead of keeping its proportions. */
  readonly wide = input(false);
  readonly opened = model(false);
  readonly restarted = output<void>();

  protected readonly uid = `escenario-${++instances}`;
  protected readonly main = MAIN_BUTTON;
  protected readonly plain = PLAIN_BUTTON;

  protected readonly startLabel = computed(() => {
    if (!this.step()) return 'Ver el resultado';
    return this.done().length ? 'Continuar la práctica' : 'Empezar la práctica';
  });
  protected readonly progress = computed(() => {
    const total = this.steps().length;
    if (!this.step()) return 'Práctica completada';
    return this.done().length ? `${this.done().length} de ${total} momentos` : `${total} momentos`;
  });

  /** While it grows or shrinks, the card and the window are the same thing for the browser. */
  protected readonly morphing = signal(false);

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');
  private readonly changes = inject(ChangeDetectorRef);
  private readonly document = inject(DOCUMENT);

  constructor() {
    effect(() => {
      // Every moment starts from the top of its panel.
      this.step();
      this.panel().nativeElement.scrollTop = 0;
    });
  }

  protected barColor(id: string): string {
    if (this.done().includes(id)) return 'bg-emerald-600 dark:bg-emerald-400';
    return this.step()?.id === id ? 'bg-(--practice-ring)' : 'bg-border dark:bg-gray-600';
  }

  protected open(): void {
    this.morph(() => {
      this.opened.set(true);
      this.changes.detectChanges();
      this.dialog().nativeElement.showModal?.();
    });
  }

  protected close(event?: Event): void {
    event?.preventDefault();
    if (!this.opened()) return;
    this.morph(() => {
      this.dialog().nativeElement.close?.();
      this.opened.set(false);
      this.changes.detectChanges();
    });
  }

  private morph(change: () => void): void {
    const view = this.document.defaultView;
    const calm = view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? true;
    if (calm || !this.document.startViewTransition) {
      change();
      return;
    }
    this.morphing.set(true);
    this.changes.detectChanges();
    const transition = this.document.startViewTransition(change);
    transition.ready.catch(() => undefined);
    void transition.finished.finally(() => this.morphing.set(false));
  }
}

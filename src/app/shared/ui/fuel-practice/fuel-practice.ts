import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  ASK_CHOICES,
  Choice,
  LOAD_ROWS,
  Light,
  LoadRow,
  MISSIONS,
  Mission,
  PREVENT_CHOICES,
  UNIT_ROWS,
  UnitRow,
  WEEK,
  measureError,
} from './fuel-case';
import { PracticeStage } from '../practice-stage/practice-stage';
import { MAIN_BUTTON, PLAIN_BUTTON, PracticeEnding } from '../practice-stage/practice-ui';
import { FuelScene, Tickets } from './fuel-scene';

/** Where the slider starts: far from the answer on purpose. */
const START_LEVEL = 10;

let instances = 0;

/**
 * "Practica sin riesgo" of the fuel: a load that does not add up, connected to nothing. The tank
 * of the week is made of glass, so the liters nobody can explain are seen.
 */
@Component({
  selector: 'app-fuel-practice',
  imports: [PracticeStage, FuelScene],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fuel-practice.html',
  host: { class: 'block' },
})
export class FuelPractice {
  protected readonly uid = `combustible-${++instances}`;
  protected readonly main = MAIN_BUTTON;
  protected readonly plain = PLAIN_BUTTON;
  protected readonly missions = MISSIONS;
  protected readonly ending: PracticeEnding = {
    title: 'Cada litro tiene su kilómetro',
    clean: 'Lo lograste sin un solo tropiezo. Ya puedes revisar las cargas de tu flota.',
    again: 'Repite e intenta hacerlo sin ninguno.',
  };
  protected readonly unitRows = UNIT_ROWS;
  protected readonly loadRows = LOAD_ROWS;
  protected readonly askChoices = ASK_CHOICES;
  protected readonly preventChoices = PREVENT_CHOICES;
  protected readonly week = WEEK;
  protected readonly lightClass: Record<Light, string> = {
    Rojo: 'border-red-700 bg-red-100 text-red-900 dark:border-red-400 dark:bg-red-950 dark:text-red-200',
    Amarillo:
      'border-amber-700 bg-amber-100 text-amber-900 dark:border-amber-400 dark:bg-amber-950 dark:text-amber-200',
    Verde:
      'border-emerald-700 bg-emerald-100 text-emerald-900 dark:border-emerald-400 dark:bg-emerald-950 dark:text-emerald-200',
    Gris: 'border-gray-500 bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
  };

  protected readonly level = signal(START_LEVEL);
  private readonly solved = signal(0);
  protected readonly done = computed(() =>
    MISSIONS.slice(0, this.solved()).map((mission) => mission.id),
  );
  protected readonly mission = computed<Mission | null>(() => MISSIONS[this.solved()] ?? null);
  /** Nobody asked: four weeks went by and the second load happened every Thursday. */
  protected readonly repeated = signal(false);
  /** Decisions that would have cost money or trust on a real day. */
  protected readonly slips = signal(0);
  /** What just happened: read aloud by screen readers. */
  protected readonly notice = signal('');

  protected readonly excess = computed(() => this.solved() === 2 || this.solved() === 3);
  protected readonly tickets = computed<Tickets>(() => {
    if (this.repeated()) return 'pile';
    if (this.solved() < 3) return 'none';
    return this.solved() === 3 ? 'double' : 'solved';
  });
  protected readonly locked = computed(() => this.solved() >= 5);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  protected chooseRow(row: UnitRow | LoadRow): void {
    if (row.why) this.slip(row.why);
    else this.solve();
  }

  protected checkLevel(): void {
    const error = measureError(this.level());
    if (error) this.slip(error);
    else this.solve();
  }

  protected choose(choice: Choice): void {
    if (choice.outcome === 'right') {
      this.solve();
      return;
    }
    this.slip(choice.why);
    if (choice.outcome === 'repeat') {
      this.repeated.set(true);
      this.focus('[data-back]');
    }
  }

  protected goBack(): void {
    this.repeated.set(false);
    this.notice.set('Es lunes otra vez. Solo hay una carga por revisar.');
    this.focus('[data-sheet]');
  }

  protected restart(): void {
    this.solved.set(0);
    this.repeated.set(false);
    this.slips.set(0);
    this.level.set(START_LEVEL);
    this.notice.set('Vuelves al inicio del lunes.');
    this.focus('[data-sheet]');
  }

  private solve(): void {
    this.notice.set(this.mission()?.learnt ?? '');
    this.solved.update((count) => count + 1);
    this.focus(this.mission() ? '[data-sheet]' : '[data-end]');
  }

  private slip(why: string): void {
    this.slips.update((count) => count + 1);
    this.notice.set(why);
  }

  private focus(selector: string): void {
    afterNextRender(() => this.host.nativeElement.querySelector<HTMLElement>(selector)?.focus(), {
      injector: this.injector,
    });
  }
}

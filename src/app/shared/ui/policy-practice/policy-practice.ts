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
import { Cover, PolicyScene } from './policy-scene';
import {
  ASK_CHOICES,
  CHECK_CHOICES,
  Choice,
  DUE_ROWS,
  DueRow,
  FormField,
  MISSIONS,
  Mission,
  MissionId,
  OPEN_CHOICES,
  PAPER,
  formError,
  suggestExpiry,
} from './policy-week';

const BUTTON =
  'min-h-11 cursor-pointer rounded-lg px-4 py-2 text-left text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5b3fd6] focus-visible:ring-offset-2';

let instances = 0;

/**
 * "Practica sin riesgo" of the paperwork: keep the EJ-101 insured, connected to nothing. The
 * policy is an umbrella over the unit, and the storm gets closer with every day that goes by.
 */
@Component({
  selector: 'app-policy-practice',
  imports: [PolicyScene],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './policy-practice.html',
  host: { class: 'mt-6 block print:hidden' },
})
export class PolicyPractice {
  protected readonly uid = `poliza-${++instances}`;
  protected readonly main = `${BUTTON} bg-[#5b3fd6] font-semibold text-white hover:bg-[#4a31b8]`;
  protected readonly plain = `${BUTTON} border border-[#6f6a90] bg-white font-medium hover:bg-[#eceaf7]`;
  protected readonly input =
    'mt-1 h-11 w-full rounded-lg border border-[#6f6a90] bg-white px-3 text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5b3fd6]';
  protected readonly missions = MISSIONS;
  protected readonly dueRows = DUE_ROWS;
  protected readonly askChoices = ASK_CHOICES;
  protected readonly openChoices = OPEN_CHOICES;
  protected readonly checkChoices = CHECK_CHOICES;
  protected readonly paper = PAPER;

  protected readonly doneAt = signal<string>(PAPER.doneAt);
  protected readonly expiresAt = signal(suggestExpiry(PAPER.doneAt));
  protected readonly reference = signal('');
  protected readonly cost = signal('');
  protected readonly attached = signal(false);
  protected readonly errorField = signal<FormField | null>(null);
  protected readonly errorText = signal('');
  /** While false, the end date follows the date it was done, as in Vigiliner. */
  private expiryTouched = false;

  private readonly solved = signal(0);
  protected readonly doneCount = this.solved.asReadonly();
  protected readonly mission = computed<Mission | null>(() => MISSIONS[this.solved()] ?? null);
  /** The reader waited too long: the days went by and the policy ended. */
  protected readonly lapsed = signal(false);
  /** Decisions that would have cost money or safety on a real day. */
  protected readonly slips = signal(0);
  /** What just happened: read aloud by screen readers. */
  protected readonly notice = signal('');

  protected readonly renewed = computed(() => this.solved() >= 4);
  protected readonly parked = computed(() => this.solved() >= 1);
  protected readonly cover = computed<Cover>(() => {
    if (this.lapsed()) return 'none';
    return this.renewed() ? 'new' : 'old';
  });
  protected readonly daysLeft = computed(() => {
    if (this.lapsed()) return -1;
    if (this.renewed()) return 373;
    return this.solved() >= 2 ? 7 : 12;
  });
  protected readonly date = computed(() => {
    if (this.lapsed()) return '16 mar';
    return this.mission()?.mark ?? '8 mar';
  });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  protected isDone(id: MissionId): boolean {
    return MISSIONS.findIndex((mission) => mission.id === id) < this.solved();
  }

  protected chooseUnit(row: DueRow): void {
    if (row.why) this.slip(row.why);
    else this.solve();
  }

  protected choose(choice: Choice): void {
    if (choice.outcome === 'right') {
      this.solve();
      return;
    }
    this.slip(choice.why);
    if (choice.outcome === 'lapse') {
      this.lapsed.set(true);
      this.focus('[data-back]');
    }
  }

  protected goBack(): void {
    this.lapsed.set(false);
    this.notice.set('Es 3 de marzo otra vez. A la póliza le quedan 12 días.');
    this.focus('[data-sheet]');
  }

  protected changeDone(value: string): void {
    this.doneAt.set(value);
    if (!this.expiryTouched) this.expiresAt.set(suggestExpiry(value));
  }

  protected changeExpiry(value: string): void {
    this.expiryTouched = true;
    this.expiresAt.set(value);
  }

  protected save(): void {
    const error = formError({
      doneAt: this.doneAt(),
      expiresAt: this.expiresAt(),
      reference: this.reference(),
      cost: this.cost(),
      attached: this.attached(),
    });
    this.errorField.set(error?.field ?? null);
    this.errorText.set(error?.text ?? '');
    if (!error) {
      this.solve();
      return;
    }
    this.slips.update((count) => count + 1);
    this.notice.set('');
    this.focus(`[data-field="${error.field}"]`);
  }

  protected restart(): void {
    this.solved.set(0);
    this.lapsed.set(false);
    this.slips.set(0);
    this.doneAt.set(PAPER.doneAt);
    this.expiresAt.set(suggestExpiry(PAPER.doneAt));
    this.expiryTouched = false;
    this.reference.set('');
    this.cost.set('');
    this.attached.set(false);
    this.errorField.set(null);
    this.errorText.set('');
    this.notice.set('Vuelves al 3 de marzo.');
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

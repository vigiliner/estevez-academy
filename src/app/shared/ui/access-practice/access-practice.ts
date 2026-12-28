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
  Access,
  CHOICES,
  Choice,
  MISSIONS,
  Mission,
  NEW_UNIT,
  Profile,
  START,
  Scope,
  YARD,
  canSee,
  judge,
} from './access-case';
import { PracticeStage } from '../practice-stage/practice-stage';
import {
  MAIN_BUTTON,
  OPTION_BOX,
  PLAIN_BUTTON,
  PracticeEnding,
} from '../practice-stage/practice-ui';
import { AccessScene, Account } from './access-scene';

const PROFILES: readonly { readonly value: Profile; readonly label: string }[] = [
  { value: 'none', label: 'Sin restricción' },
  { value: 'fleet', label: 'Flota vehicular' },
];
const SCOPES: readonly { readonly value: Scope; readonly label: string }[] = [
  { value: 'all', label: 'Todas sus unidades' },
  { value: 'only', label: 'Solo estas' },
  { value: 'except', label: 'Todas excepto estas' },
];

let instances = 0;

/**
 * "Practica sin riesgo" of the administration: the access of one person, connected to nothing. What
 * the account can see lights up in a yard at night while the reader decides.
 */
@Component({
  selector: 'app-access-practice',
  imports: [PracticeStage, AccessScene],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './access-practice.html',
  host: { class: 'block' },
})
export class AccessPractice {
  protected readonly uid = `accesos-${++instances}`;
  protected readonly main = MAIN_BUTTON;
  protected readonly plain = PLAIN_BUTTON;
  protected readonly option = OPTION_BOX;
  protected readonly missions = MISSIONS;
  protected readonly ending: PracticeEnding = {
    title: 'Cada llave, en buenas manos',
    clean: 'Lo lograste sin un solo tropiezo. Ya puedes dar accesos en la plataforma.',
    again: 'Repite e intenta hacerlo sin ninguno.',
  };
  protected readonly profiles = PROFILES;
  protected readonly scopes = SCOPES;

  protected readonly access = signal<Access>(START);
  private readonly solved = signal(0);
  protected readonly done = computed(() =>
    MISSIONS.slice(0, this.solved()).map((mission) => mission.id),
  );
  protected readonly mission = computed<Mission | null>(() => MISSIONS[this.solved()] ?? null);
  protected readonly choices = computed<readonly Choice[]>(() => {
    const id = this.mission()?.id;
    return id && id !== 'see' ? CHOICES[id] : [];
  });
  /** Two weeks went by with a list that does not include the new truck. */
  protected readonly forgotten = signal(false);
  /** Decisions that would have opened, or closed, the wrong door on a real day. */
  protected readonly slips = signal(0);
  /** What just happened: read aloud by screen readers. */
  protected readonly notice = signal('');

  protected readonly arrived = computed(() => this.forgotten() || this.solved() >= 2);
  protected readonly account = computed<Account>(() => {
    if (this.solved() === 0) return 'none';
    if (this.solved() === 4) return 'paused';
    return this.solved() >= 5 ? 'closed' : 'active';
  });
  protected readonly lit = computed(() => {
    if (this.account() !== 'active') return [];
    const units = this.arrived() ? [...YARD, NEW_UNIT] : YARD;
    return units.filter((unit) => canSee(this.access(), unit)).map((unit) => unit.name);
  });
  /** The list to choose from: a profile already leaves out the types it does not include. */
  protected readonly listed = computed(() =>
    YARD.filter((unit) => canSee({ ...this.access(), scope: 'all' }, unit)),
  );

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  protected setProfile(profile: Profile): void {
    this.access.update((access) => ({ ...access, profile }));
  }

  protected setScope(scope: Scope): void {
    this.access.update((access) => ({ ...access, scope }));
  }

  protected toggle(name: string): void {
    this.access.update((access) => ({
      ...access,
      units: access.units.includes(name)
        ? access.units.filter((unit) => unit !== name)
        : [...access.units, name],
    }));
  }

  protected save(): void {
    const { kind, why } = judge(this.access());
    if (kind === 'right') {
      this.solve();
      return;
    }
    this.slip(why);
    if (kind === 'later') {
      this.forgotten.set(true);
      this.focus('[data-back]');
    }
  }

  protected choose(choice: Choice): void {
    if (choice.outcome === 'right') this.solve();
    else this.slip(choice.why);
  }

  protected goBack(): void {
    this.forgotten.set(false);
    this.notice.set('Regresaste al primer día. El camión nuevo todavía no llega.');
    this.focus('[data-sheet]');
  }

  protected restart(): void {
    this.solved.set(0);
    this.access.set(START);
    this.forgotten.set(false);
    this.slips.set(0);
    this.notice.set('Vuelves al inicio, un día antes de que empiece Daniela.');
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

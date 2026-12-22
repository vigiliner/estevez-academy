import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  ACTION_LABELS,
  CONFIRM_WORD,
  Command,
  CommandState,
  MISSIONS,
  MissionId,
  PRACTICE_FLEET,
  PracticeUnit,
  RemoteAction,
  odometerError,
} from './practice-fleet';

/** How long the practice GPS takes to receive the order, and then to confirm it. */
export const SEND_MS = 900;
export const CONFIRM_MS = 2200;

/** Vigiliner keeps the last six commands of a unit on screen. */
const HISTORY = 6;
/** From here on Vigiliner paints the speed red. */
const SPEEDING = 80;
/** From here on Vigiliner says that the unit is moving. */
const MOVING = 5;

let instances = 0;

/**
 * "Practica sin riesgo": the live map and the remote actions of Vigiliner, with an invented fleet
 * and connected to nothing. The reader learns the one lesson that matters (never stop a moving
 * vehicle) by doing it here first.
 */
@Component({
  selector: 'app-fleet-practice',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fleet-practice.html',
  host: { class: 'mt-6 block print:hidden' },
})
export class FleetPractice {
  /** Two roles show the same map on one page: each keeps its own ids. */
  protected readonly uid = `practica-${++instances}`;
  protected readonly missions = MISSIONS;
  protected readonly labels = ACTION_LABELS;
  protected readonly confirmWord = CONFIRM_WORD;

  protected readonly units = signal(PRACTICE_FLEET);
  private readonly selectedId = signal<string | null>(null);
  protected readonly selected = computed(
    () => this.units().find((unit) => unit.id === this.selectedId()) ?? null,
  );

  protected readonly pending = signal<RemoteAction | null>(null);
  /** The two steps of stopping an engine: the warning, then the word. */
  protected readonly typing = signal(false);
  protected readonly typed = signal('');
  protected readonly odometer = signal('');
  protected readonly odometerMessage = signal<string | null>(null);

  private readonly commands = signal<readonly Command[]>([]);
  protected readonly history = computed(() =>
    this.commands()
      .filter((command) => command.unitId === this.selectedId())
      .slice(0, HISTORY),
  );
  protected readonly busy = computed(() =>
    this.history().some((command) => command.state !== 'Confirmado'),
  );

  private readonly done = signal<ReadonlySet<MissionId>>(new Set());
  protected readonly doneCount = computed(() => this.done().size);
  protected readonly mission = computed(
    () => MISSIONS.find((mission) => !this.done().has(mission.id)) ?? null,
  );
  /** What just happened: read aloud by screen readers. */
  protected readonly notice = signal('');

  /** The camera: it glides to the chosen unit. */
  protected readonly camera = computed(() => {
    const unit = this.selected();
    return unit ? `scale(1.7) translate(${50 - unit.x}%, ${50 - unit.y}%)` : 'none';
  });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();
  private nextCommand = 1;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stopTimers());
  }

  protected isDone(id: MissionId): boolean {
    return this.done().has(id);
  }

  protected isMoving(unit: PracticeUnit): boolean {
    return unit.speed > MOVING;
  }

  protected isSpeeding(unit: PracticeUnit): boolean {
    return unit.speed > SPEEDING;
  }

  protected stateOf(unit: PracticeUnit): string {
    if (unit.locked) return 'Bloqueada';
    return this.isMoving(unit) ? 'Activa' : 'Inactiva';
  }

  protected choose(unit: PracticeUnit): void {
    this.closeDialog();
    this.selectedId.set(unit.id);
    this.notice.set('');
    if (this.isSpeeding(unit)) this.complete('find');
    // On a phone the detail opens below the list: bring it into view.
    this.onRender('[data-detail]', (detail) => detail.scrollIntoView?.({ block: 'nearest' }));
  }

  protected showFleet(): void {
    this.closeDialog();
    this.selectedId.set(null);
  }

  protected ask(action: RemoteAction): void {
    this.closeDialog();
    this.pending.set(action);
    this.focus('[data-dialog]');
  }

  protected goOn(): void {
    this.typing.set(true);
    this.focus('[data-word]');
  }

  protected cancel(): void {
    const unit = this.selected();
    const wasSafe = this.pending() === 'off' && !!unit && this.isMoving(unit);
    this.closeDialog();
    this.focus('[data-actions] button');
    if (wasSafe) this.complete('wait');
  }

  /** Vigiliner does not let the word be pasted: it has to be typed. */
  protected refusePaste(event: Event): void {
    event.preventDefault();
    this.notice.set('No se puede pegar: escribe la palabra.');
  }

  protected confirm(): void {
    const action = this.pending();
    const unit = this.selected();
    if (!action || !unit) return;
    if (action === 'off') {
      if (this.typed() !== CONFIRM_WORD) return;
      // The practice goes on, but it says what would have happened.
      if (this.isMoving(unit)) {
        this.closeDialog();
        this.notice.set(
          `Alto: la ${unit.id} iba a ${unit.speed} km/h y pudo haber un accidente. Aquí no pasó nada; inténtalo otra vez y cancela.`,
        );
        this.focus('[data-actions] button');
        return;
      }
    }
    this.send(action, unit);
  }

  protected activate(withOdometer: boolean): void {
    const unit = this.selected();
    if (!unit) return;
    if (!withOdometer) {
      this.send('on', unit);
      this.notice.set(`La ${unit.id} se activará y queda en «Pendientes de odómetro».`);
      return;
    }
    const error = odometerError(this.odometer(), unit.odometer);
    this.odometerMessage.set(error);
    if (error) {
      this.focus('[data-odometer]');
      return;
    }
    const km = Number(this.odometer().replaceAll(/[,\s]/g, ''));
    this.send('on', unit);
    this.change(unit.id, { odometer: km });
  }

  protected restart(): void {
    this.stopTimers();
    this.units.set(PRACTICE_FLEET);
    this.commands.set([]);
    this.done.set(new Set());
    this.showFleet();
    this.notice.set('La práctica empezó de nuevo.');
  }

  private send(action: RemoteAction, unit: PracticeUnit): void {
    const id = this.nextCommand++;
    const label = ACTION_LABELS[action];
    this.commands.update((all) => [{ id, unitId: unit.id, label, state: 'Enviando' }, ...all]);
    this.closeDialog();
    this.notice.set(`${label}: enviando la orden a la ${unit.id}.`);
    this.focus('[data-history]');
    this.after(SEND_MS, () => this.mark(id, 'En ruta'));
    this.after(SEND_MS + CONFIRM_MS, () => this.finish(id, action, unit.id));
  }

  private finish(id: number, action: RemoteAction, unitId: string): void {
    this.mark(id, 'Confirmado');
    this.notice.set(`${ACTION_LABELS[action]}: confirmado en la ${unitId}.`);
    if (action === 'off') {
      this.change(unitId, { locked: true });
      this.complete('lock');
    }
    if (action === 'on') {
      this.change(unitId, { locked: false });
      this.complete('unlock');
    }
  }

  /** Challenges are done in order: acting on one's own never skips the lesson before it. */
  private complete(id: MissionId): void {
    const mission = this.mission();
    if (mission?.id !== id) return;
    this.done.update((all) => new Set([...all, id]));
    this.notice.set(`¡Bien! ${mission.learnt}`);
  }

  private mark(id: number, state: CommandState): void {
    this.commands.update((all) => all.map((one) => (one.id === id ? { ...one, state } : one)));
  }

  private change(unitId: string, changes: Partial<PracticeUnit>): void {
    this.units.update((all) =>
      all.map((unit) => (unit.id === unitId ? { ...unit, ...changes } : unit)),
    );
  }

  private closeDialog(): void {
    this.pending.set(null);
    this.typing.set(false);
    this.typed.set('');
    this.odometer.set('');
    this.odometerMessage.set(null);
  }

  private focus(selector: string): void {
    this.onRender(selector, (element) => element.focus());
  }

  private onRender(selector: string, run: (element: HTMLElement) => void): void {
    const find = () => this.host.nativeElement.querySelector<HTMLElement>(selector);
    afterNextRender(
      () => {
        const element = find();
        if (element) run(element);
      },
      { injector: this.injector },
    );
  }

  private after(ms: number, run: () => void): void {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      run();
    }, ms);
    this.timers.add(timer);
  }

  private stopTimers(): void {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers.clear();
  }
}

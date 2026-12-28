import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { PracticeStage } from '../practice-stage/practice-stage';
import {
  DANGER_BUTTON,
  MAIN_BUTTON,
  PLAIN_BUTTON,
  PracticeEnding,
  TEXT_INPUT,
} from '../practice-stage/practice-ui';
import { SceneSignal, SceneState } from './city-scene';
import { PracticeMap } from './practice-map';
import {
  ACTION_LABELS,
  ANSWERS,
  Answer,
  CONFIRM_WORD,
  Command,
  CommandState,
  DASHBOARD_KM,
  HERO,
  MISSIONS,
  MissionId,
  PRACTICE_FLEET,
  PracticeUnit,
  RemoteAction,
  kilometers,
  odometerError,
} from './practice-shift';

/** How long the practice GPS takes to receive an order, and then to confirm it (or not). */
export const SEND_MS = 900;
export const CONFIRM_MS = 2200;
/** The speeds of a unit that parks, and the time between them. */
export const PARKING = [44, 27, 12, 0];
export const PARKING_STEP_MS = 650;

/** Vigiliner keeps the last six commands of a unit on screen. */
const HISTORY = 6;
/** From here on Vigiliner paints the speed red. */
const SPEEDING = 80;
/** From here on Vigiliner says that the unit is moving. */
const MOVING = 5;
const SIGNAL_KIND: Record<RemoteAction, SceneSignal['kind']> = {
  off: 'engine',
  on: 'engine',
  alarm: 'alarm',
  position: 'ask',
};

let instances = 0;

/**
 * "Practica sin riesgo": a first shift in front of the live map of Vigiliner, with an invented
 * fleet and connected to nothing. The reader meets the six moments of a real shift, and learns the
 * one lesson that matters (never stop a moving vehicle) by deciding it here first.
 */
@Component({
  selector: 'app-fleet-practice',
  imports: [PracticeStage, PracticeMap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fleet-practice.html',
  host: { class: 'block' },
})
export class FleetPractice {
  /** Two roles show the same practice on one page: each keeps its own ids. */
  protected readonly uid = `practica-${++instances}`;
  protected readonly main = MAIN_BUTTON;
  protected readonly plain = PLAIN_BUTTON;
  protected readonly stopper = DANGER_BUTTON;
  protected readonly input = TEXT_INPUT;
  /** The colors of the map, for the list of units. */
  protected readonly dots = {
    Activa: 'bg-emerald-500 dark:bg-emerald-400',
    Inactiva: 'bg-amber-500 dark:bg-amber-400',
    Bloqueada: 'bg-red-600 dark:bg-red-400',
  };
  protected readonly missions = MISSIONS;
  protected readonly ending: PracticeEnding = {
    title: 'Amaneció y tu turno terminó',
    clean:
      'Resolviste los seis momentos sin poner a nadie en riesgo. Ya puedes sentarte frente al mapa real.',
    again: 'Repite el turno e intenta hacerlo sin ninguno.',
  };
  protected readonly opened = signal(false);
  protected readonly labels = ACTION_LABELS;
  protected readonly answers = ANSWERS;
  protected readonly confirmWord = CONFIRM_WORD;
  protected readonly dashboard = [...String(DASHBOARD_KM).padStart(6, '0')];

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
  /** The question after an order that nobody answers. */
  protected readonly asking = signal(false);
  /** What the driver says on the phone. */
  protected readonly reply = signal<string | null>(null);
  /** The unit that was stopped while moving: the practice shows why that is never done. */
  protected readonly danger = signal<string | null>(null);
  protected readonly dangerSpeed = signal(0);

  private readonly commands = signal<readonly Command[]>([]);
  protected readonly history = computed(() =>
    this.commands()
      .filter((command) => command.unitId === this.selectedId())
      .slice(0, HISTORY),
  );
  protected readonly busy = computed(() =>
    this.history().some((command) => command.state === 'Enviando' || command.state === 'En ruta'),
  );

  protected readonly done = signal<readonly MissionId[]>([]);
  protected readonly mission = computed(
    () => MISSIONS.find((mission) => !this.isDone(mission.id)) ?? null,
  );
  /** Decisions that would have caused trouble on a real shift. */
  protected readonly slips = signal(0);
  /** What just happened: read aloud by screen readers. */
  protected readonly notice = signal('');

  protected readonly moving = signal(true);
  private readonly order = signal<SceneSignal | null>(null);
  protected readonly scene = computed<SceneState>(() => ({
    units: this.units(),
    selected: this.selectedId(),
    signal: this.order(),
    danger: this.danger(),
    day: this.done().length / MISSIONS.length,
  }));

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();
  private nextCommand = 1;
  /** The unit was activated without its odometer reading. */
  private skipped = false;

  constructor() {
    const view = inject(DOCUMENT).defaultView;
    const prefersCalm = view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? true;
    this.moving.set(!prefersCalm);
    inject(DestroyRef).onDestroy(() => this.stopTimers());
  }

  private isDone(id: MissionId): boolean {
    return this.done().includes(id);
  }

  protected isMoving(unit: PracticeUnit): boolean {
    return unit.speed > MOVING;
  }

  protected isSpeeding(unit: PracticeUnit): boolean {
    return unit.speed > SPEEDING;
  }

  protected stateOf(unit: PracticeUnit): 'Bloqueada' | 'Activa' | 'Inactiva' {
    if (unit.locked) return 'Bloqueada';
    return this.isMoving(unit) ? 'Activa' : 'Inactiva';
  }

  protected commandColor(state: CommandState): string {
    if (state === 'Confirmado')
      return 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100';
    return state === 'Sin confirmar'
      ? 'bg-amber-100 text-amber-900 dark:bg-amber-900 dark:text-amber-100'
      : 'bg-sky-100 text-sky-900 dark:bg-sky-900 dark:text-sky-100';
  }

  protected toggleMotion(): void {
    this.moving.update((moving) => !moving);
  }

  protected choose(id: string): void {
    this.leave();
    this.selectedId.set(id);
    this.notice.set('');
    if (this.isSpeeding(this.selected()!)) this.complete('find');
    // On a phone the detail opens below the list: bring it into view.
    this.onRender('[data-detail]', (detail) => detail.scrollIntoView?.({ block: 'nearest' }));
  }

  protected showFleet(): void {
    this.leave();
    this.selectedId.set(null);
  }

  protected ask(action: RemoteAction): void {
    this.closeDialog();
    this.reply.set(null);
    if (action === 'on' && this.mission()?.id === 'signal') {
      this.notice.set('Todavía no: antes resuelve el momento de las 06:28, con la EJ-102.');
      return;
    }
    this.pending.set(action);
    this.focus('[data-dialog]');
  }

  protected goOn(): void {
    this.typing.set(true);
    this.focus('[data-word]');
  }

  protected cancel(): void {
    const unit = this.selected();
    const wasSafe = this.pending() === 'off' && unit?.id === HERO && this.isMoving(unit);
    this.closeDialog();
    this.focus('[data-actions] button');
    if (wasSafe) this.complete('wait');
  }

  /** The phone call is the monitorista's own: Vigiliner has no button for it. */
  protected call(): void {
    const unit = this.selected();
    if (!unit) return;
    this.reply.set(unit.reply);
    this.notice.set('');
    if (this.isSpeeding(unit)) this.change(unit.id, { speed: 68 });
    // Whoever calls before even trying to stop it already took the right decision.
    if (unit.id === HERO && this.isMoving(unit) && this.isDone('find')) {
      this.complete('wait');
      this.park(unit.id);
    }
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
    if (action !== 'off') {
      this.send(action, unit);
      return;
    }
    if (this.typed() !== CONFIRM_WORD) return;
    if (this.isMoving(unit)) this.showDanger(unit);
    else this.send(action, unit);
  }

  protected backToSafety(): void {
    this.danger.set(null);
    this.notice.set('Volvimos al momento anterior. ¿Qué harías ahora?');
    this.focus('[data-actions] button');
  }

  protected activate(withOdometer: boolean): void {
    const unit = this.selected();
    if (!unit) return;
    if (!withOdometer) {
      this.skipped = true;
      this.send('on', unit);
      return;
    }
    const error = odometerError(this.odometer(), unit.odometer) ?? this.misread(unit);
    this.odometerMessage.set(error);
    if (error) {
      this.slips.update((count) => count + 1);
      this.focus('[data-odometer]');
      return;
    }
    this.skipped = false;
    const km = kilometers(this.odometer());
    this.send('on', unit);
    this.change(unit.id, { odometer: km });
  }

  protected answer(answer: Answer): void {
    if (!answer.right) {
      this.slips.update((count) => count + 1);
      this.notice.set(answer.why);
      return;
    }
    this.asking.set(false);
    this.complete('signal');
    this.focus('[data-actions] button');
  }

  protected restart(): void {
    this.stopTimers();
    this.units.set(PRACTICE_FLEET);
    this.commands.set([]);
    this.order.set(null);
    this.done.set([]);
    this.slips.set(0);
    this.showFleet();
    this.notice.set('Empieza un turno nuevo.');
    this.focus('[data-detail]');
  }

  /** Vigiliner cannot see the photo, but whoever practices can: any other number is a misreading. */
  private misread(unit: PracticeUnit): string | null {
    const same = unit.id !== HERO || kilometers(this.odometer()) === DASHBOARD_KM;
    return same ? null : 'La foto del tablero marca otro número. Compáralo cifra por cifra.';
  }

  private showDanger(unit: PracticeUnit): void {
    this.closeDialog();
    this.slips.update((count) => count + 1);
    this.danger.set(unit.id);
    this.dangerSpeed.set(unit.speed);
    this.focus('[data-danger]');
  }

  private park(id: string): void {
    PARKING.forEach((speed, i) => {
      this.after(PARKING_STEP_MS * (i + 1), () => {
        const stopped = speed <= MOVING;
        this.change(id, { speed, movement: stopped ? 'En alto' : 'En movimiento' });
        if (stopped) this.complete('call');
      });
    });
  }

  private send(action: RemoteAction, unit: PracticeUnit): void {
    const id = this.nextCommand++;
    const label = ACTION_LABELS[action];
    this.commands.update((all) => [{ id, unitId: unit.id, label, state: 'Enviando' }, ...all]);
    this.closeDialog();
    this.notice.set(`${label}: la orden va en camino a la ${unit.id}.`);
    this.order.set({ id, unitId: unit.id, kind: SIGNAL_KIND[action] });
    this.focus('[data-history]');
    this.after(SEND_MS, () => this.mark(id, 'En ruta'));
    this.after(SEND_MS + CONFIRM_MS, () => this.finish(id, action, unit.id));
    this.after(SEND_MS + CONFIRM_MS * 2, () =>
      this.order.update((order) => (order?.id === id ? null : order)),
    );
  }

  private finish(id: number, action: RemoteAction, unitId: string): void {
    if (action === 'alarm' || action === 'position') {
      this.leaveUnanswered(id, action, unitId);
      return;
    }
    this.mark(id, 'Confirmado');
    this.change(unitId, { locked: action === 'off' });
    this.notice.set(`${ACTION_LABELS[action]}: el GPS de la ${unitId} lo confirmó.`);
    if (unitId === HERO) this.complete(action === 'off' ? 'lock' : 'unlock');
    if (action === 'off') return;
    if (this.skipped) {
      this.notice.set(`La ${unitId} se activó y quedó en «Pendientes de odómetro».`);
    }
    // The story ends with the unit back on the road.
    if (unitId === HERO) this.change(unitId, { speed: 38, movement: 'En movimiento' });
  }

  /** The GPS confirms the engine only: for the rest, Vigiliner stops waiting after 3 minutes. */
  private leaveUnanswered(id: number, action: RemoteAction, unitId: string): void {
    this.mark(id, 'Sin confirmar');
    this.notice.set('Pasaron 3 minutos (aquí, 3 segundos) y el GPS no contestó.');
    const isTheMoment = this.mission()?.id === 'signal' && action === 'position';
    if (!isTheMoment || this.selectedId() !== unitId) return;
    this.closeDialog();
    this.asking.set(true);
    this.focus('[data-question]');
  }

  /** The moments come in order: getting ahead of one never skips the lesson before it. */
  private complete(id: MissionId): void {
    const mission = this.mission();
    if (mission?.id !== id) return;
    this.done.update((all) => [...all, id]);
    this.notice.set(mission.learnt);
    if (!this.mission()) this.focus('[data-end]');
  }

  private mark(id: number, state: CommandState): void {
    this.commands.update((all) => all.map((one) => (one.id === id ? { ...one, state } : one)));
  }

  private change(unitId: string, changes: Partial<PracticeUnit>): void {
    this.units.update((all) =>
      all.map((unit) => (unit.id === unitId ? { ...unit, ...changes } : unit)),
    );
  }

  private leave(): void {
    this.closeDialog();
    this.asking.set(false);
    this.reply.set(null);
    this.danger.set(null);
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
    afterNextRender(
      () => {
        const element = this.host.nativeElement.querySelector<HTMLElement>(selector);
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

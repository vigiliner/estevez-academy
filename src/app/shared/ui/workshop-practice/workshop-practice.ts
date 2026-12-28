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
  Action,
  ActionId,
  Answer,
  DATES,
  DETOURS,
  MISSIONS,
  MissionId,
  NEEDED,
  ORDER_ACTIONS,
  OrderStatus,
  PRIORITIES,
  Priority,
  REPORT_ACTIONS,
  REQUEST_STEPS,
  RequestStatus,
  STOCK_ANSWERS,
  WORKSHOPS,
  exitError,
} from './workshop-day';
import { PracticeStage } from '../practice-stage/practice-stage';
import {
  DIALOG_BOX,
  MAIN_BUTTON,
  PLAIN_BUTTON,
  PracticeEnding,
  TEXT_INPUT,
} from '../practice-stage/practice-ui';
import { Delivery, TruckPlace, WorkshopScene } from './workshop-scene';

/** How long the supplier takes to bring the missing disc. */
export const DELIVERY_MS = 3500;

type Dialog = 'convert' | 'schedule' | 'finish';

interface LogEntry {
  readonly time: string;
  readonly text: string;
}

let instances = 0;

/**
 * "Practica sin riesgo" of the workshop: one real day of a work order, connected to nothing. The
 * reader carries the paper of the EJ-101 from the driver's report to the closed order.
 */
@Component({
  selector: 'app-workshop-practice',
  imports: [PracticeStage, WorkshopScene],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './workshop-practice.html',
  host: { class: 'block' },
})
export class WorkshopPractice {
  protected readonly uid = `taller-${++instances}`;
  protected readonly main = MAIN_BUTTON;
  protected readonly plain = PLAIN_BUTTON;
  protected readonly input = TEXT_INPUT;
  protected readonly dialogBox = DIALOG_BOX;
  protected readonly missions = MISSIONS;
  protected readonly ending: PracticeEnding = {
    title: 'La EJ-101 volvió a la ruta',
    clean: 'Cerraste la orden sin un solo tropiezo. Ya puedes llevar una de verdad.',
    again: 'Repite el día e intenta hacerlo sin ninguno.',
  };
  protected readonly priorities = PRIORITIES;
  protected readonly dates = DATES;
  protected readonly workshops = WORKSHOPS;
  protected readonly stockAnswers = STOCK_ANSWERS;
  protected readonly needed = NEEDED;

  protected readonly report = signal<'Nuevo' | 'En revisión'>('Nuevo');
  /** Null until the report becomes an order. */
  protected readonly order = signal<OrderStatus | null>(null);
  protected readonly request = signal<RequestStatus | null>(null);
  protected readonly stock = signal(1);
  protected readonly fitted = signal(false);
  protected readonly partsError = signal<string | null>(null);
  protected readonly delivery = signal<Delivery>('none');
  protected readonly log = signal<readonly LogEntry[]>([]);

  protected readonly dialog = signal<Dialog | null>(null);
  protected readonly dialogError = signal<string | null>(null);
  protected readonly priority = signal<Priority>('Media');
  protected readonly outOfService = signal(false);
  protected readonly date = signal<string | null>(null);
  protected readonly workshop = signal<string | null>(null);
  protected readonly odometer = signal('');

  protected readonly done = signal<readonly MissionId[]>([]);
  protected readonly mission = computed(
    () => MISSIONS.find((mission) => !this.isDone(mission.id)) ?? null,
  );
  /** Decisions that would have cost time or safety on a real day. */
  protected readonly slips = signal(0);
  /** What just happened: read aloud by screen readers. */
  protected readonly notice = signal('');

  protected readonly actions = computed<readonly Action[]>(() => {
    const status = this.order();
    return status ? ORDER_ACTIONS[status] : REPORT_ACTIONS;
  });
  protected readonly operating = computed(() =>
    ['En proceso', 'En espera de refacciones'].includes(this.order() ?? ''),
  );
  protected readonly requestStep = computed(() => {
    const status = this.request();
    return status ? (REQUEST_STEPS[status] ?? null) : null;
  });
  /** The request arrived, but the shelf does not know it yet. */
  protected readonly askingStock = computed(
    () => this.request() === 'Recibida' && !this.isDone('request'),
  );
  protected readonly unitStatus = computed(() =>
    this.operating() || this.order() === 'Terminada' ? 'En mantenimiento' : 'Asignado',
  );
  protected readonly place = computed<TruckPlace>(() => {
    const status = this.order();
    if (status === 'Cerrada') return 'gone';
    // Down again before it leaves.
    if (status === 'Programada' || status === 'Terminada') return 'inside';
    if (this.operating()) return this.fitted() ? 'repaired' : 'lifted';
    return 'door';
  });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private timer: ReturnType<typeof setTimeout> | undefined;

  private readonly moves: Partial<Record<ActionId, () => void>> = {
    convert: () => this.open('convert'),
    review: () => this.review(),
    approve: () => this.advance('Aprobada', 'approve'),
    schedule: () => this.open('schedule'),
    start: () => this.advance('En proceso', 'start'),
    wait: () => this.wait(),
    resume: () => this.resume(),
    finish: () => this.finish(),
    close: () => this.advance('Cerrada', 'close'),
  };

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  private isDone(id: MissionId): boolean {
    return this.done().includes(id);
  }

  protected act(id: ActionId): void {
    const move = this.moves[id];
    if (move) move();
    else this.slip(DETOURS[id] ?? '');
  }

  protected closeDialog(): void {
    this.dialog.set(null);
    this.focus('[data-actions] button');
  }

  protected createOrder(): void {
    if (this.priority() === 'Baja' || this.priority() === 'Media') {
      this.refuse(
        `Con prioridad ${this.priority()} se atendería después de otras. Sin frenos no se espera.`,
      );
      return;
    }
    if (!this.outOfService()) {
      this.refuse(
        'Si no marcas «Unidad fuera de servicio», seguirá viéndose como asignada mientras la reparan.',
      );
      return;
    }
    this.advance('Pendiente de aprobación', 'report', 'Orden creada');
  }

  protected scheduleOrder(): void {
    if (!this.date() || !this.workshop()) {
      this.dialogError.set('Indica fecha y taller');
      return;
    }
    if (this.date() !== DATES[0]) {
      this.refuse(
        'Falta mucho para el viernes y la unidad no puede circular así. Busca un lugar hoy.',
      );
      return;
    }
    this.advance('Programada');
    this.notice.set('Programada. La unidad ya entró: inicia el trabajo.');
  }

  protected finishOrder(): void {
    const error = exitError(this.odometer());
    if (error) {
      this.refuse(error);
      return;
    }
    this.advance('Terminada');
    this.notice.set('Terminada no es cerrada: revisa la unidad y cierra la orden.');
  }

  /** The database refuses a part that is not on the shelf; that is not the reader's mistake. */
  protected addDiscs(): void {
    if (this.stock() < NEEDED) {
      this.partsError.set(`Existencia insuficiente de Disco de freno (hay ${this.stock()})`);
      this.notice.set(
        'El inventario no alcanza. La unidad no puede salir con un solo disco nuevo.',
      );
      return;
    }
    this.stock.update((count) => count - NEEDED);
    this.fitted.set(true);
    this.partsError.set(null);
    this.write('Refacción agregada: 2 discos de freno');
    this.notice.set('Los discos salieron del inventario y su costo ya está en la orden.');
    this.focus('[data-sheet]');
  }

  protected createRequest(): void {
    if (this.order() !== 'En espera de refacciones') {
      this.notice.set(
        'Primero pon la orden «En espera de refacciones»: así todos saben por qué se detuvo.',
      );
      return;
    }
    this.request.set('Borrador');
    this.write('Requisición creada: 1 disco de freno');
    this.notice.set('Nació como borrador: todavía puedes corregirla antes de enviarla.');
    this.focus('[data-request]');
  }

  protected moveRequest(): void {
    const step = this.requestStep();
    if (!step) return;
    if (step.next === 'Recibida' && this.delivery() !== 'here') {
      this.slip('Todavía no llega. Se marca recibida cuando la pieza está en el taller.');
      return;
    }
    this.request.set(step.next);
    this.write(`Requisición: ${step.next}`);
    this.notice.set(step.notice);
    if (step.next === 'Enviada a compras') this.bringDisc();
    this.focus(step.next === 'Recibida' ? '[data-question]' : '[data-request]');
  }

  protected answerStock(answer: Answer): void {
    if (!answer.right) {
      this.slip('Recibir la requisición no mueve el inventario. La entrada se registra aparte.');
      return;
    }
    this.stock.set(NEEDED);
    this.delivery.set('none');
    this.write('Entrada en Refacciones: 1 disco de freno');
    this.complete('request');
    this.focus('[data-sheet]');
  }

  protected restart(): void {
    clearTimeout(this.timer);
    this.report.set('Nuevo');
    this.order.set(null);
    this.request.set(null);
    this.stock.set(1);
    this.fitted.set(false);
    this.partsError.set(null);
    this.delivery.set('none');
    this.log.set([]);
    this.done.set([]);
    this.slips.set(0);
    this.priority.set('Media');
    this.outOfService.set(false);
    this.date.set(null);
    this.workshop.set(null);
    this.odometer.set('');
    this.dialog.set(null);
    this.notice.set('Empieza un día nuevo.');
    this.focus('[data-sheet]');
  }

  private review(): void {
    if (this.report() === 'En revisión') {
      this.notice.set('Ya está en revisión. Falta decidir: ¿orden de trabajo o descartar?');
      return;
    }
    this.report.set('En revisión');
    this.notice.set('En revisión avisa que alguien lo vio, pero todavía nadie lo repara.');
  }

  private wait(): void {
    if (this.fitted()) {
      this.slip('Ya no falta ninguna pieza: los dos discos están puestos.');
      return;
    }
    this.advance('En espera de refacciones', 'pause');
  }

  private resume(): void {
    if (this.stock() < NEEDED) {
      this.slip('Todavía falta un disco. Reanuda cuando los dos estén en el almacén.');
      return;
    }
    this.advance('En proceso');
    this.notice.set('El trabajo sigue. Ahora sí, agrega los dos discos.');
  }

  private finish(): void {
    if (!this.fitted()) {
      this.slip('Alto: la unidad saldría a la calle sin frenos. Faltan los dos discos.');
      return;
    }
    this.open('finish');
  }

  private bringDisc(): void {
    this.delivery.set('coming');
    this.timer = setTimeout(() => {
      this.delivery.set('here');
      this.notice.set('Llegó el proveedor con el disco.');
    }, DELIVERY_MS);
  }

  private advance(status: OrderStatus, mission?: MissionId, entry: string = status): void {
    this.dialog.set(null);
    this.order.set(status);
    this.write(entry);
    this.notice.set('');
    if (mission) this.complete(mission);
    this.focus(this.mission() ? '[data-sheet]' : '[data-end]');
  }

  private complete(id: MissionId): void {
    this.done.update((all) => [...all, id]);
    this.notice.set(MISSIONS.find((mission) => mission.id === id)!.learnt);
  }

  private write(text: string): void {
    const time = this.mission()?.mark ?? '';
    this.log.update((all) => [...all, { time, text }]);
  }

  private open(dialog: Dialog): void {
    this.notice.set('');
    this.dialogError.set(null);
    this.dialog.set(dialog);
    this.focus('[data-dialog]');
  }

  private refuse(error: string): void {
    this.slips.update((count) => count + 1);
    this.dialogError.set(error);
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

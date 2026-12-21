import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { MODULE_ICON_PATHS, Product, ProductFamily } from '../../../shared/models/product.model';

/** How long each chapter stays on screen while the story plays by itself. */
export const CHAPTER_MS = 6500;

/**
 * The road of the unit, in the map's own units (1200 × 400). Roads run past the edges because the
 * drawing overflows its box to fill the panel, whatever its shape.
 */
const ROAD =
  'M -600 352 C -380 352 -160 330 -20 330 C 90 330 110 290 180 262 S 300 120 430 118 S 560 262 690 268 S 830 96 960 104 S 1090 210 1230 176 S 1500 90 1800 120';
/** Where the first and the last stop are on the road (% of its length). */
const FIRST_STOP = 30;
const LAST_STOP = 70;

const STREETS = [
  'M -600 70 L 1800 70',
  'M -600 181 L 1800 241',
  'M -600 365 L 1800 329',
  'M 118 -300 L 118 700',
  'M 300 -300 L 360 700',
  'M 590 -300 L 490 700',
  'M 751 -300 L 821 700',
  'M 1012 -300 L 1012 700',
  'M -170 -300 L -140 700',
  'M 1330 -300 L 1300 700',
];

interface Vehicle {
  readonly road: string;
  readonly from: string;
  readonly to: string;
  readonly trip: string;
  /** Where it stands while nothing moves. */
  readonly at: string;
}

/** The rest of the fleet: small dots on the side streets. */
const TRAFFIC: readonly Vehicle[] = [
  { road: STREETS[0], from: '4%', to: '96%', trip: '34s', at: '22%' },
  { road: STREETS[1], from: '96%', to: '4%', trip: '41s', at: '64%' },
  { road: STREETS[2], from: '4%', to: '96%', trip: '38s', at: '47%' },
  { road: STREETS[4], from: '96%', to: '4%', trip: '22s', at: '30%' },
  { road: STREETS[6], from: '4%', to: '96%', trip: '26s', at: '72%' },
];

/**
 * Living cover of the Vigiliner family: a night map where one unit drives through a day, and every
 * stop is a module. The story plays once by itself (never when the reader prefers less motion) and
 * can always be paused; choosing a stop takes the wheel. The map is decorative: everything it says
 * is in the chapter and in the buttons below it.
 */
@Component({
  selector: 'app-fleet-story',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fleet-story.html',
})
export class FleetStory {
  readonly family = input.required<ProductFamily>();
  readonly modules = input.required<readonly Product[]>();

  protected readonly road = ROAD;
  protected readonly streets = STREETS;
  protected readonly traffic = TRAFFIC;

  protected readonly index = signal(0);
  protected readonly playing = signal(false);

  protected readonly stops = computed(() => {
    const modules = this.modules();
    const gap = (LAST_STOP - FIRST_STOP) / Math.max(1, modules.length - 1);
    return modules.map((module, i) => ({
      slug: module.slug,
      name: module.moduleName ?? module.name,
      time: module.moduleStory?.time ?? '',
      title: module.moduleStory?.title ?? module.moduleStage ?? '',
      text: module.moduleStory?.text ?? module.moduleSummary ?? '',
      iconPath: module.moduleIcon ? MODULE_ICON_PATHS[module.moduleIcon] : '',
      distance: FIRST_STOP + gap * i,
    }));
  });
  protected readonly current = computed(() => this.stops()[this.index()]);
  protected readonly distance = computed(() => this.current().distance);
  private readonly atEnd = computed(() => this.index() === this.stops().length - 1);
  protected readonly playLabel = computed(() => {
    if (this.playing()) return 'Pausar';
    return this.atEnd() ? 'Ver de nuevo' : 'Reproducir';
  });

  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const view = inject(DOCUMENT).defaultView;
    const prefersCalm = view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? true;
    if (!prefersCalm) this.play();
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected pathOf(road: string): string {
    return `path('${road}')`;
  }

  protected goTo(index: number): void {
    this.pause();
    this.index.set(index);
  }

  protected togglePlay(): void {
    if (this.playing()) {
      this.pause();
      return;
    }
    if (this.atEnd()) this.index.set(0);
    this.play();
  }

  private play(): void {
    this.playing.set(true);
    this.timer = setTimeout(() => this.advance(), CHAPTER_MS);
  }

  private pause(): void {
    clearTimeout(this.timer);
    this.playing.set(false);
  }

  /** Next chapter; the story ends at the last one, it never loops by itself. */
  private advance(): void {
    if (this.atEnd()) {
      this.pause();
      return;
    }
    this.index.update((index) => index + 1);
    this.play();
  }
}

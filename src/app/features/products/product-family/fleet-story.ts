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
import { MODULE_ICON_PATHS, Product, ProductFamily } from '../../../shared/models/product.model';
import { CITY, CLOUDS, HORIZON, STARS, lightAt } from './fleet-city';
import { ROUTE_HEIGHT, ROUTE_WIDTH, buildRoute } from './fleet-route';
import { ModuleCard } from './module-card';

/** How long each chapter stays on screen while the story plays by itself. */
export const CHAPTER_MS = 6500;

/** The units that take turns on the road, each with its color. The texts speak of the first one. */
const UNITS = [
  { name: 'EJ-101', color: '#22d3ee' },
  { name: 'EJ-102', color: '#fbbf24' },
  { name: 'EJ-103', color: '#4ade80' },
  { name: 'EJ-104', color: '#f9a8d4' },
];

const glow = (at: string, color: string) =>
  `radial-gradient(90% 130% at ${at}, ${color}, transparent 70%)`;

/** The light over the map at each stop, by day (light theme) and by night (dark theme). */
const SKIES = [
  { day: glow('8% 100%', '#ffc48f'), night: glow('8% 100%', '#b4532a66') },
  { day: glow('30% 0%', '#b5dcff'), night: glow('30% 0%', '#1d6fb866') },
  { day: glow('50% 0%', '#9fd4ff'), night: glow('50% 0%', '#2b8fc466') },
  { day: glow('75% 100%', '#ffd98a'), night: glow('75% 100%', '#c2701c66') },
  { day: glow('95% 100%', '#f5b8d8'), night: glow('95% 100%', '#6d3fd680') },
];

/** Streets of the ground, from the horizon down. */
const STREETS = [
  'M -100 92 L 1300 86',
  'M -100 186 L 1300 178',
  'M 60 80 L 20 210',
  'M 240 80 L 220 210',
  'M 480 80 L 470 210',
  'M 720 80 L 730 210',
  'M 960 80 L 980 210',
  'M 1140 80 L 1180 210',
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
  { road: STREETS[0], from: '96%', to: '4%', trip: '43s', at: '58%' },
  { road: STREETS[1], from: '96%', to: '4%', trip: '41s', at: '64%' },
  { road: STREETS[1], from: '4%', to: '96%', trip: '38s', at: '47%' },
];

/**
 * Living cover of the Vigiliner family, in one piece: a city with the family's title, and the
 * cards of its modules right under the stops. A unit drives through its day and lights the card of
 * each stop; when it leaves, another one of another color takes the road, over and over.
 *
 * The city follows the theme: by day in the light one, by night in the dark one. Changing the
 * theme makes the sun set, the moon rise and the windows light up (colors in `styles.css`).
 *
 * It never starts by itself when the reader prefers less motion, and it can always be paused.
 * Pointing at a card, or reaching it with the keyboard, takes the unit there for as long as it
 * lasts; choosing a stop leaves it there. The drawing is decorative: the chapter says it in words.
 */
@Component({
  selector: 'app-fleet-story',
  imports: [ModuleCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fleet-story.html',
})
export class FleetStory {
  readonly family = input.required<ProductFamily>();
  readonly modules = input.required<readonly Product[]>();
  readonly stats = input<readonly { value: number; label: string }[]>([]);

  protected readonly viewBox = `0 0 ${ROUTE_WIDTH} ${ROUTE_HEIGHT}`;
  protected readonly routeHeight = ROUTE_HEIGHT;
  protected readonly streets = STREETS;
  protected readonly traffic = TRAFFIC;
  protected readonly city = CITY;
  protected readonly horizon = HORIZON;
  protected readonly stars = STARS;
  protected readonly clouds = CLOUDS;
  protected readonly chapterTime = `${CHAPTER_MS}ms`;

  private readonly chosen = signal(0);
  /** The card the reader is pointing at, if any. */
  private readonly held = signal<number | null>(null);
  /** How many units have already finished their day. */
  private readonly lap = signal(0);
  protected readonly playing = signal(false);
  protected readonly index = computed(() => this.held() ?? this.chosen());
  protected readonly counting = computed(() => this.playing() && this.held() === null);

  protected readonly route = computed(() => buildRoute(this.modules().length));
  protected readonly unit = computed(() => UNITS[this.lap() % UNITS.length]);
  protected readonly stops = computed(() =>
    this.modules().map((module, i) => {
      const { x, y, distance } = this.route().stops[i];
      const text = module.moduleStory?.text ?? module.moduleSummary ?? '';
      return {
        module,
        slug: module.slug,
        name: module.moduleName ?? module.name,
        time: module.moduleStory?.time ?? '',
        title: module.moduleStory?.title ?? module.moduleStage ?? '',
        text: text.replaceAll(UNITS[0].name, this.unit().name),
        iconPath: module.moduleIcon ? MODULE_ICON_PATHS[module.moduleIcon] : '',
        sky: SKIES[i % SKIES.length],
        x,
        y,
        left: (x / ROUTE_WIDTH) * 100,
        top: (y / ROUTE_HEIGHT) * 100,
        distance,
      };
    }),
  );
  protected readonly current = computed(() => this.stops()[this.index()]);

  /** Where the sun or the moon is. */
  protected readonly light = computed(() => {
    const { x, y } = lightAt(this.index(), this.stops().length);
    return `translate(${x}px, ${y}px)`;
  });

  /** The unit of this lap and, while it drives off, the one of the lap before. */
  protected readonly vehicles = computed(() => {
    const lap = this.lap();
    const now = { lap, color: this.unit().color, at: this.current().distance, leaving: false };
    if (!lap) return [now];
    const { color } = UNITS[(lap - 1) % UNITS.length];
    return [{ lap: lap - 1, color, at: 100, leaving: true }, now];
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
    this.chosen.set(index);
  }

  protected togglePlay(): void {
    if (this.playing()) this.pause();
    else this.play();
  }

  /** The reader looks at a card: the unit goes there and the story waits. */
  protected hold(index: number): void {
    clearTimeout(this.timer);
    this.held.set(index);
  }

  /** The story goes on from the card the reader was looking at. */
  protected release(): void {
    const held = this.held();
    if (held === null) return;
    this.chosen.set(held);
    this.held.set(null);
    if (this.playing()) this.play();
  }

  private play(): void {
    clearTimeout(this.timer);
    this.playing.set(true);
    this.timer = setTimeout(() => this.advance(), CHAPTER_MS);
  }

  private pause(): void {
    clearTimeout(this.timer);
    this.playing.set(false);
  }

  /** Next chapter. After the last one, another unit starts its day. */
  private advance(): void {
    if (this.chosen() < this.stops().length - 1) {
      this.chosen.update((index) => index + 1);
    } else {
      this.chosen.set(0);
      this.lap.update((lap) => lap + 1);
    }
    this.play();
  }
}

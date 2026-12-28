import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NEW_UNIT, UnitKind, YARD } from './access-case';

/** The account of the monitor: not invited yet, working, on pause or closed. */
export type Account = 'none' | 'active' | 'paused' | 'closed';

const SIGNS: Record<Account, string> = {
  none: 'PUESTO LIBRE',
  active: 'MONITORISTA',
  paused: 'EN PAUSA',
  closed: 'SIN ACCESO',
};

const FIRST = 230;
const STEP = 100;

const BODY: Record<UnitKind, string> = {
  car: 'M -46 34 V 18 Q -44 10 -32 9 L -18 -8 H 16 L 30 9 Q 46 11 46 22 V 34 Z',
  pickup: 'M -48 34 V 6 H -4 V -12 H 20 L 32 6 Q 48 9 48 20 V 34 Z',
  truck: 'M -48 34 V -38 H 14 V 34 Z M 18 34 V -14 H 34 Q 42 -14 44 -4 L 48 12 V 34 Z',
  equipment: 'M -36 34 V -8 H 36 V 34 Z M -22 -8 V -20 H 6 V -8 Z',
};
const GLASS: Record<UnitKind, string> = {
  car: 'M -22 8 L -13 -3 H -2 V 8 Z M 4 8 V -3 H 13 L 21 8 Z',
  pickup: 'M 2 6 V -6 H 16 L 24 6 Z',
  truck: 'M 24 10 V -7 H 34 L 40 10 Z',
  equipment: 'M 8 2 H 28 V 8 H 8 Z M 8 13 H 28 V 19 H 8 Z',
};

/**
 * The yard: what the account can see has its lamp on. It only draws; the words next to it
 * say the same.
 */
@Component({
  selector: 'app-access-scene',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      --sky: #c9dcfb;
      --horizon: #edf3fe;
      --city: #a3b7e0;
      --room: #f6f9ff;
      --frame: #7488bf;
      --off: #7f91bd;
      --ground: #c6d3ee;
      --off-glass: #a9b8dd;
      --light: #ffcf3f;
      --bulb: #e39a00;
      --name: #2f3f6e;
      --name-on: #5c3a00;
    }
    :host-context(.dark) {
      --sky: #111b3a;
      --horizon: #1d2c58;
      --city: #0c142c;
      --room: #2b3a6b;
      --frame: #3b4d88;
      --off: #0c142c;
      --ground: #26335f;
      --off-glass: #26335f;
      --light: #ffe08a;
      --bulb: #ffe08a;
      --name: #b9c6f2;
      --name-on: #ffe9b0;
    }
    .night,
    :host-context(.dark) .day {
      opacity: 0;
    }
    :host-context(.dark) .night {
      opacity: 1;
    }
  `,
  template: `
    <svg
      viewBox="0 0 960 318"
      preserveAspectRatio="xMidYMid slice"
      class="block h-full w-full"
      aria-hidden="true"
    >
      <rect width="960" height="318" fill="var(--sky)" />
      <rect y="150" width="960" height="100" fill="var(--horizon)" />
      @for (star of stars; track star.x) {
        <circle
          [attr.cx]="star.x"
          [attr.cy]="star.y"
          [attr.r]="star.r"
          fill="#cdd9ff"
          class="night"
        />
      }
      <path d="M 846 30 a 26 26 0 1 0 26 38 a 21 21 0 0 1 -26 -38" fill="#fff2c4" class="night" />
      <circle cx="858" cy="60" r="28" fill="#ffd166" class="day" />
      <!-- The sleeping city -->
      <path
        d="M0 214 V160 H54 V132 H104 V176 H150 V146 H196 V214 Z M764 214 V150 H812 V178 H858 V128 H906 V164 H960 V214 Z"
        fill="var(--city)"
      />
      <!-- The monitoring room, over the yard -->
      <rect x="300" y="20" width="360" height="150" rx="6" fill="var(--room)" />
      <rect x="292" y="12" width="376" height="14" rx="4" fill="var(--frame)" />
      <rect x="320" y="42" width="200" height="92" rx="5" fill="var(--off)" />
      @if (account() === 'active') {
        <g class="access-lamp">
          <rect x="320" y="42" width="200" height="92" rx="5" fill="#ffd98a" />
          <rect x="336" y="54" width="84" height="54" rx="4" fill="#17224a" />
          <path
            d="M 344 96 L 362 78 L 380 88 L 410 64"
            fill="none"
            stroke="#6fe0c4"
            stroke-width="5"
          />
          <circle cx="466" cy="80" r="17" fill="#4a2c22" />
          <path d="M 434 134 Q 436 100 466 100 Q 496 100 498 134 Z" fill="#0f7a6c" />
          <path d="M 449 80 a 17 19 0 0 1 34 0" fill="none" stroke="#17224a" stroke-width="5" />
          <rect x="444" y="76" width="9" height="15" rx="4" fill="#17224a" />
        </g>
      }
      <rect x="532" y="58" width="112" height="60" rx="5" [attr.fill]="signColor()" />
      <text x="588" y="82" text-anchor="middle" font-size="13" font-weight="700" fill="#111b3a">
        {{ sign() }}
      </text>
      <!-- The key of the account -->
      <g transform="translate(566 101)" fill="none" stroke="#111b3a" stroke-width="4">
        <circle r="6" />
        <path d="M 6 0 H 40 M 32 0 V 7 M 40 0 V 7" />
        @if (account() === 'closed') {
          <path d="M -8 9 L 46 -9" stroke="#b3263b" stroke-width="5" />
        }
      </g>
      <!-- The yard -->
      <rect y="214" width="960" height="104" fill="var(--ground)" />
      <path d="M0 214 H960" stroke="var(--frame)" stroke-width="4" />
      @for (spot of spots(); track spot.name) {
        <g [attr.transform]="'translate(' + spot.x + ' 0)'">
          <path d="M 0 214 V 160 H 0" stroke="var(--frame)" stroke-width="5" />
          <g [class.access-arrive]="spot.isNew">
            @if (spot.lit) {
              <g class="access-lamp" [attr.data-lit]="spot.name">
                <path d="M -11 164 H 11 L 54 290 H -54 Z" fill="var(--light)" opacity="0.45" />
                <ellipse cy="288" rx="54" ry="10" fill="var(--light)" opacity="0.65" />
              </g>
            }
            <g transform="translate(0 246)">
              <path [attr.d]="spot.body" [attr.fill]="spot.lit ? spot.color : 'var(--off)'" />
              <path [attr.d]="spot.glass" [attr.fill]="spot.lit ? '#e4f4fb' : 'var(--off-glass)'" />
              @if (spot.wheels) {
                <circle cx="-26" cy="35" r="10" fill="#0c142c" />
                <circle cx="29" cy="35" r="10" fill="#0c142c" />
              }
            </g>
            @if (spot.isNew && !spot.lit) {
              <g transform="translate(0 190)">
                <circle r="16" fill="#ff8f7a" />
                <path d="M 0 -9 V 2 M 0 6 V 10" stroke="#111b3a" stroke-width="5" />
              </g>
            }
            <text
              y="311"
              text-anchor="middle"
              font-size="20"
              font-weight="700"
              [attr.fill]="spot.lit ? 'var(--name-on)' : 'var(--name)'"
            >
              {{ spot.name }}
            </text>
          </g>
          <path
            d="M -13 164 L -7 154 H 7 L 13 164 Z"
            [attr.fill]="spot.lit ? 'var(--bulb)' : 'var(--frame)'"
          />
        </g>
      }
    </svg>
  `,
})
export class AccessScene {
  /** Names of the units the account can see. */
  readonly lit = input.required<readonly string[]>();
  /** The new truck is already in the yard. */
  readonly arrived = input.required<boolean>();
  readonly account = input.required<Account>();

  protected readonly stars = [40, 118, 190, 262, 700, 744, 806, 918].map((x, i) => ({
    x,
    y: 24 + ((i * 37) % 84),
    r: 1.5 + (i % 3) * 0.6,
  }));
  protected readonly sign = computed(() => SIGNS[this.account()]);
  protected readonly signColor = computed(() =>
    this.account() === 'active' ? '#8ff0d6' : '#aab8ea',
  );
  protected readonly spots = computed(() => {
    const units = this.arrived() ? [...YARD, NEW_UNIT] : YARD;
    return units.map((unit, i) => ({
      name: unit.name,
      x: FIRST + i * STEP,
      lit: this.lit().includes(unit.name),
      isNew: unit === NEW_UNIT,
      body: BODY[unit.kind],
      glass: GLASS[unit.kind],
      wheels: unit.kind !== 'equipment',
      color: { car: '#f4f7f8', pickup: '#4fb3e8', truck: '#4fd1b5', equipment: '#ffb65c' }[
        unit.kind
      ],
    }));
  });
}

import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { EXCESS, JUSTIFIED, WEEK } from './fuel-case';

/** Tickets on the counter: the week, the second one of Thursday, or four weeks of them. */
export type Tickets = 'none' | 'double' | 'pile' | 'solved';

/** The glass tank next to the pump: liters from the bottom up. */
const TANK = { top: 66, bottom: 286, liters: 100 };
const yOf = (liters: number) => TANK.bottom - ((TANK.bottom - TANK.top) * liters) / TANK.liters;

/** The fuel station at dawn. It only draws; the words next to it say the same. */
@Component({
  selector: 'app-fuel-scene',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      --sky: #ffd9bd;
      --haze: #f9b99c;
      --far: #e2a79c;
      --near: #c98d8f;
      --ground: #8d7f88;
      --edge: #6f626c;
      --post: #b3a29d;
      --beam: 0.35;
    }
    :host-context(.dark) {
      --sky: #171d42;
      --haze: #4a3566;
      --far: #2f2b58;
      --near: #211f45;
      --ground: #34365f;
      --edge: #4c4a7c;
      --post: #cfc8dc;
      --beam: 0.3;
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
      viewBox="0 24 960 318"
      preserveAspectRatio="xMaxYMid slice"
      class="block h-full w-full"
      aria-hidden="true"
    >
      <rect width="960" height="380" fill="var(--sky)" />
      <rect width="960" height="150" fill="var(--haze)" opacity="0.55" />
      <g class="night" fill="#dfe6ff">
        @for (x of stars; track x) {
          <circle [attr.cx]="x" [attr.cy]="34 + ((x * 7) % 90)" [attr.r]="1.4 + (x % 3) * 0.6" />
        }
      </g>
      <circle cx="250" cy="236" r="58" fill="#fff0c2" class="day" />
      <circle cx="54" cy="96" r="24" fill="#f6efcf" class="night" />
      <path
        d="M0 262 Q 120 196 262 246 T 520 232 T 760 244 T 960 222 V 312 H 0 Z"
        fill="var(--far)"
      />
      <path d="M0 284 Q 210 244 430 276 T 960 262 V 312 H 0 Z" fill="var(--near)" />
      <rect y="298" width="960" height="84" fill="var(--ground)" />
      <rect y="298" width="960" height="5" fill="var(--edge)" />
      <!-- Canopy with its lights -->
      <rect x="150" y="100" width="14" height="200" fill="var(--post)" />
      <rect x="612" y="100" width="14" height="200" fill="var(--post)" />
      <path d="M 168 104 H 608 L 660 298 H 116 Z" fill="#fff3c9" opacity="var(--beam)" />
      <rect x="104" y="58" width="568" height="46" rx="6" fill="#fffaf3" />
      <rect x="104" y="86" width="568" height="10" fill="#0f7a6c" />
      <text x="388" y="80" text-anchor="middle" font-size="20" font-weight="700" fill="#0b4f47">
        GASOLINERA
      </text>
      <!-- Truck -->
      <g transform="translate(176 31)">
        <rect x="0" y="152" width="212" height="112" rx="6" fill="#f4f7f8" />
        <rect y="220" width="212" height="14" fill="#1b9ad6" />
        <text x="106" y="200" text-anchor="middle" font-size="34" font-weight="700" fill="#0b3a6e">
          EJ-101
        </text>
        <path
          d="M 216 264 V 170 H 268 Q 280 170 286 182 L 304 218 Q 322 222 322 238 V 264 Z"
          fill="#1b9ad6"
        />
        <path d="M 232 182 H 264 Q 271 182 275 190 L 288 216 H 232 Z" fill="#cfeaf5" />
        <text x="250" y="241" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">
          EJ-101
        </text>
        <rect x="310" y="232" width="12" height="12" rx="3" fill="#ffe08a" />
        <rect x="-4" y="260" width="330" height="10" rx="3" fill="#1c1d33" />
        @for (x of [58, 266]; track x) {
          <g [attr.transform]="'translate(' + x + ' 272)'">
            <circle r="27" fill="#1c1d33" />
            <circle r="12" fill="#c9c7de" />
          </g>
        }
      </g>
      <!-- Pump and its hose -->
      <path
        d="M 552 214 Q 520 214 522 252 Q 524 284 500 272 Q 486 262 484 254"
        fill="none"
        stroke="#1c1d33"
        stroke-width="7"
        stroke-linecap="round"
        class="fuel-hose"
      />
      <rect x="544" y="140" width="62" height="158" rx="8" fill="#0f7a6c" />
      <rect x="551" y="150" width="48" height="42" rx="4" fill="#10252b" />
      <text x="575" y="172" text-anchor="middle" font-size="20" font-weight="700" fill="#ffd166">
        {{ pump() }}
      </text>
      <text x="575" y="187" text-anchor="middle" font-size="11" fill="#ffe9b0">{{ unit() }}</text>
      <rect x="538" y="292" width="74" height="8" fill="#0b4f47" />
      @if (locked()) {
        <g class="fuel-pop">
          <circle cx="575" cy="240" r="25" fill="#fffaf3" />
          <path
            d="M 566 236 v -6 a 9 9 0 0 1 18 0 v 6"
            fill="none"
            stroke="#0b4f47"
            stroke-width="5"
          />
          <rect x="561" y="235" width="28" height="20" rx="3" fill="#0b4f47" />
        </g>
      }
      <!-- The tank of the week, in glass -->
      <g transform="translate(24 0)">
        <rect x="716" y="58" width="104" height="236" rx="16" fill="#fffaf3" opacity="0.94" />
        <rect x="724" y="66" width="88" height="220" rx="10" fill="#e6dcd8" />
        <rect
          x="724"
          width="88"
          [attr.y]="loadedY"
          [attr.height]="bottom - loadedY"
          fill="#f08a24"
          class="fuel-level"
        />
        @if (excess()) {
          <g class="fuel-pop">
            <rect
              x="724"
              width="88"
              [attr.y]="loadedY"
              [attr.height]="fairY - loadedY"
              fill="#b3263b"
            />
            <text
              x="768"
              [attr.y]="(loadedY + fairY) / 2 + 7"
              text-anchor="middle"
              font-size="20"
              font-weight="700"
              fill="#fff"
            >
              {{ extra }} L
            </text>
          </g>
        }
        @for (mark of marks; track mark.liters) {
          <path [attr.d]="'M 724 ' + mark.y + ' h 14'" stroke="#1c1d33" stroke-width="2" />
          <text x="742" [attr.y]="mark.y + 5" font-size="13" fill="#1c1d33">{{ mark.liters }}</text>
        }
        <!-- The level the reader moves -->
        <g class="fuel-mark" [style.transform]="'translateY(' + levelY() + 'px)'">
          <path d="M 716 0 H 826" stroke="#0b4f47" stroke-width="5" />
          <path d="M 826 0 l 14 -12 h 88 v 24 h -88 Z" fill="#0b4f47" />
          <text x="884" y="6" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">
            {{ level() }} litros
          </text>
        </g>
      </g>
      <!-- Tickets: what was paid -->
      @for (ticket of slips(); track ticket) {
        <g
          class="fuel-pop"
          [attr.transform]="'translate(' + (634 + ticket * 5) + ' ' + (178 + ticket * 7) + ')'"
        >
          <rect width="78" height="92" fill="#fffaf3" stroke="#74465c" stroke-width="2" />
          <text x="39" y="30" text-anchor="middle" font-size="15" font-weight="700" fill="#3d3447">
            {{ extra }} L
          </text>
          <path d="M 12 46 H 66 M 12 58 H 66 M 12 70 H 48" stroke="#9c5f6c" stroke-width="4" />
        </g>
      }
      @if (tickets() === 'solved') {
        <g class="fuel-pop" transform="translate(706 274)">
          <circle r="22" fill="#0f7a6c" />
          <path d="M -10 1 l 7 8 l 14 -17" fill="none" stroke="#fff" stroke-width="5" />
        </g>
      }
    </svg>
  `,
})
export class FuelScene {
  /** The liters the reader set with the slider. */
  readonly level = input.required<number>();
  /** The part without an explanation is already painted. */
  readonly excess = input.required<boolean>();
  readonly tickets = input.required<Tickets>();
  /** The card has its limit: a second load right after is refused. */
  readonly locked = input.required<boolean>();

  protected readonly stars = [30, 71, 118, 690, 214, 286, 352, 431, 508, 566, 640];
  protected readonly extra = EXCESS;
  protected readonly bottom = TANK.bottom;
  protected readonly loadedY = yOf(WEEK.liters);
  protected readonly fairY = yOf(JUSTIFIED);
  protected readonly marks = [20, 40].map((liters) => ({ liters, y: yOf(liters) }));
  protected readonly levelY = computed(() => yOf(this.level()));
  protected readonly pump = computed(() => (this.locked() ? '240' : WEEK.liters));
  protected readonly unit = computed(() => (this.locked() ? 'minutos' : 'litros'));
  protected readonly slips = computed(() => {
    const count = { none: 0, double: 2, pile: 5, solved: 1 }[this.tickets()];
    return Array.from({ length: count }, (_, i) => i);
  });
}

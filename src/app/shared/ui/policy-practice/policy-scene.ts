import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** The umbrella over the truck: the policy that ends, none, or the renewed one. */
export type Cover = 'old' | 'none' | 'new';

/** How far the storm is: it arrives the day the policy ends. */
function stormAt(daysLeft: number): number {
  if (daysLeft < 0) return 0;
  return daysLeft <= 7 ? 190 : 330;
}

/** The road, seen from the side. It only draws; the words next to it say the same. */
@Component({
  selector: 'app-policy-scene',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      --sky: #b5d5f6;
      --horizon: #e3effb;
      --far: #8fc0ae;
      --near: #6aa391;
      --road: #777b9b;
      --edge: #585c7e;
      --frame: #2a2c48;
      --rain: #4f78b5;
      --cloud: #5b608c;
      --cloud-light: #7a80ad;
    }
    :host-context(.dark) {
      --sky: #131938;
      --horizon: #252e5c;
      --far: #1f4350;
      --near: #173440;
      --road: #32365f;
      --edge: #4d5387;
      --frame: #8f96c4;
      --rain: #c9d8ff;
      --cloud: #464c80;
      --cloud-light: #626aa6;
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
      preserveAspectRatio="xMidYMid slice"
      class="block h-full w-full"
      aria-hidden="true"
    >
      <rect width="960" height="380" fill="var(--sky)" />
      <rect y="150" width="960" height="150" fill="var(--horizon)" />
      <g class="night" fill="#dfe6ff">
        @for (x of stars; track x) {
          <circle [attr.cx]="x" [attr.cy]="34 + ((x * 7) % 90)" [attr.r]="1.4 + (x % 3) * 0.6" />
        }
      </g>
      <circle cx="112" cy="92" r="32" fill="#ffd166" class="day" />
      <path d="M 118 62 a 32 32 0 1 0 28 46 a 27 27 0 0 1 -28 -46" fill="#f6efcf" class="night" />
      <rect width="960" height="380" fill="#23264a" class="policy-dusk" [attr.opacity]="dusk()" />
      <!-- Hills -->
      <path d="M0 250 Q 150 176 310 240 T 620 226 T 960 236 V 312 H 0 Z" fill="var(--far)" />
      <path d="M0 280 Q 210 226 430 272 T 960 262 V 312 H 0 Z" fill="var(--near)" />
      <!-- Road -->
      <rect y="296" width="960" height="84" fill="var(--road)" />
      <rect y="296" width="960" height="5" fill="var(--edge)" />
      <g class="policy-road" [class.policy-moving]="moving()">
        @for (x of dashes; track x) {
          <rect [attr.x]="x" y="318" width="52" height="6" rx="2" fill="#f4f2ff" />
        }
      </g>
      <!-- The yard: the EJ-103 waits here, under a roof, once somebody stops it -->
      <g>
        <rect x="0" y="176" width="214" height="12" fill="var(--frame)" />
        <rect x="196" y="186" width="9" height="112" fill="var(--frame)" />
        <g transform="translate(4 212) scale(0.56)">
          <rect y="0" width="180" height="118" rx="6" fill="#f4f7f8" />
          <rect y="74" width="180" height="14" fill="#8a86ad" />
          <text x="90" y="54" text-anchor="middle" font-size="34" font-weight="700" fill="#2a2c48">
            EJ-103
          </text>
          <path
            d="M 184 118 V 26 H 236 Q 248 26 254 38 L 272 74 Q 290 78 290 94 V 118 Z"
            fill="#8a86ad"
          />
          <path d="M 200 38 H 232 Q 239 38 243 46 L 256 72 H 200 Z" fill="#dcdaf0" />
          <circle cx="54" cy="128" r="27" fill="#1c1d33" />
          <circle cx="236" cy="128" r="27" fill="#1c1d33" />
        </g>
        @if (parked()) {
          <g class="policy-drop">
            <rect x="176" y="256" width="52" height="34" rx="4" fill="#c62f45" />
            <text x="202" y="279" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">
              ALTO
            </text>
            <rect x="199" y="290" width="6" height="9" fill="#2a2c48" />
          </g>
        }
      </g>
      <!-- Calendar with the days the policy has left -->
      <g transform="translate(206 40) scale(0.86)">
        <rect width="118" height="116" rx="8" fill="#f8f7ff" />
        <path d="M0 8 Q0 0 8 0 H110 Q118 0 118 8 V32 H0 Z" fill="#5b3fd6" />
        <text x="59" y="23" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">
          {{ date() }}
        </text>
        <text
          x="59"
          y="80"
          text-anchor="middle"
          font-size="42"
          font-weight="700"
          [attr.fill]="daysLeft() < 0 ? '#c62f45' : '#2a2c48'"
        >
          {{ daysLeft() < 0 ? 0 : daysLeft() }}
        </text>
        <text x="59" y="103" text-anchor="middle" font-size="15" fill="#4b4870">
          días de póliza
        </text>
      </g>
      <!-- Truck and its umbrella -->
      <g [class.policy-bounce]="moving()">
        @if (cover() !== 'none') {
          <g transform="translate(0 6)">
            <g class="policy-umbrella">
              <path d="M 478 206 V 104" stroke="var(--frame)" stroke-width="7" />
              <path
                d="M 316 128 Q 330 38 478 32 Q 626 38 640 128 Q 613 108 586 128 Q 559 108 532 128 Q 505 108 478 128 Q 451 108 424 128 Q 397 108 370 128 Q 343 108 316 128 Z"
                [attr.fill]="cover() === 'new' ? '#1f9d74' : '#ff7a5c'"
              />
              <text
                x="478"
                y="88"
                text-anchor="middle"
                font-size="25"
                font-weight="700"
                fill="#1c1d33"
              >
                PÓLIZA
              </text>
              @if (cover() === 'old' && daysLeft() <= 7) {
                <path
                  d="M 556 58 l 12 14 l -10 8 l 12 16"
                  fill="none"
                  stroke="#1c1d33"
                  stroke-width="4"
                />
              }
            </g>
          </g>
        }
        <g transform="translate(330 31)">
          <rect x="0" y="152" width="212" height="112" rx="6" fill="#f4f7f8" />
          <rect y="220" width="212" height="14" fill="#1b9ad6" />
          <text
            x="106"
            y="200"
            text-anchor="middle"
            font-size="34"
            font-weight="700"
            fill="#0b3a6e"
          >
            EJ-101
          </text>
          <path
            d="M 216 264 V 170 H 268 Q 280 170 286 182 L 304 218 Q 322 222 322 238 V 264 Z"
            fill="#1b9ad6"
          />
          <path d="M 232 182 H 264 Q 271 182 275 190 L 288 216 H 232 Z" fill="#cfeaf5" />
          <rect x="310" y="232" width="12" height="12" rx="3" fill="#ffe08a" />
          <rect x="-4" y="260" width="330" height="10" rx="3" fill="#1c1d33" />
          @for (x of [58, 266]; track x) {
            <g [attr.transform]="'translate(' + x + ' 272)'">
              <circle r="27" fill="#1c1d33" />
              <g [class.policy-wheel]="moving()">
                <circle r="12" fill="#c9c7de" />
                <path d="M -12 0 H 12 M 0 -12 V 12" stroke="#1c1d33" stroke-width="3" />
              </g>
            </g>
          }
        </g>
      </g>
      <!-- The storm -->
      @if (cover() !== 'new') {
        <g class="policy-storm" [style.transform]="storm()">
          <g transform="translate(0 22)">
            <g stroke="var(--rain)" stroke-width="4" stroke-linecap="round" class="policy-rain">
              @for (x of drops; track x) {
                <path [attr.d]="'M ' + x + ' ' + (126 + (x % 5) * 9) + ' l -12 34'" />
                <path [attr.d]="'M ' + (x + 8) + ' ' + (206 + (x % 4) * 10) + ' l -12 34'" />
              }
            </g>
            <path
              d="M 420 116 Q 384 112 388 80 Q 394 50 430 54 Q 446 16 494 20 Q 540 22 552 54 Q 592 38 612 68 Q 650 70 648 98 Q 644 120 610 118 Z"
              fill="var(--cloud)"
            />
            <path
              d="M 440 116 Q 420 92 452 84 Q 470 58 508 70 Q 548 60 562 88 Q 600 84 606 116 Z"
              fill="var(--cloud-light)"
            />
            <path
              d="M 520 118 L 496 168 H 518 L 502 214 L 548 154 H 524 L 542 118 Z"
              fill="#ffd166"
            />
          </g>
        </g>
      }
    </svg>
  `,
})
export class PolicyScene {
  readonly cover = input.required<Cover>();
  readonly daysLeft = input.required<number>();
  readonly date = input.required<string>();
  /** The unit without insurance is already stopped in the yard. */
  readonly parked = input.required<boolean>();

  protected readonly stars = [30, 71, 170, 214, 286, 352, 688, 745, 811, 866, 930];
  protected readonly dashes = Array.from({ length: 12 }, (_, i) => i * 96 - 96);
  protected readonly drops = Array.from({ length: 9 }, (_, i) => 412 + i * 25);
  protected readonly moving = computed(() => this.cover() !== 'none');
  protected readonly storm = computed(() => `translateX(${stormAt(this.daysLeft())}px)`);
  protected readonly dusk = computed(() => {
    if (this.cover() === 'new') return 0;
    if (this.daysLeft() < 0) return 0.55;
    return this.daysLeft() <= 7 ? 0.3 : 0.14;
  });
}

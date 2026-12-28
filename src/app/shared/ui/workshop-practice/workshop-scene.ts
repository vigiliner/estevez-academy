import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Where the truck is: at the door, inside, on the lift, with its new discs, or back on the road. */
export type TruckPlace = 'door' | 'inside' | 'lifted' | 'repaired' | 'gone';
export type Delivery = 'none' | 'coming' | 'here';

const TRUCK: Record<TruckPlace, string> = {
  door: 'translate(-50px, 0)',
  inside: 'translate(300px, 0)',
  lifted: 'translate(300px, -96px)',
  repaired: 'translate(300px, -96px)',
  gone: 'translate(1040px, 0)',
};

/** The workshop, seen from the side. It only draws; the words next to it say the same. */
@Component({
  selector: 'app-workshop-scene',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      --wall: #d3e6e4;
      --panel: #b4d0ce;
      --sky: #eefaff;
      --trees: #9fd0ae;
      --frame: #4f7074;
      --beam: #fffbe6;
      --floor: #dde6e5;
      --edge: #a9b9b8;
    }
    :host-context(.dark) {
      --wall: #264449;
      --panel: #1d373b;
      --sky: #41697a;
      --trees: #2b5550;
      --frame: #12262a;
      --beam: #ffe9a8;
      --floor: #50625f;
      --edge: #394a49;
    }
  `,
  template: `
    <svg
      viewBox="0 0 960 380"
      preserveAspectRatio="xMidYMid slice"
      class="block h-full w-full"
      aria-hidden="true"
    >
      <!-- Back wall, with the light of the two doors -->
      <rect width="960" height="380" fill="var(--wall)" />
      <rect y="196" width="960" height="116" fill="var(--panel)" />
      <rect y="192" width="960" height="5" fill="#f2b705" />
      <g fill="var(--sky)">
        <rect y="70" width="112" height="242" />
        <rect x="848" y="70" width="112" height="242" />
      </g>
      <g fill="var(--trees)">
        <path d="M0 262 Q 30 236 58 252 T 112 246 V 312 H 0 Z" />
        <path d="M848 250 Q 880 232 910 250 T 960 244 V 312 H 848 Z" />
      </g>
      <g fill="var(--frame)">
        <rect y="52" width="118" height="20" />
        <rect x="842" y="52" width="118" height="20" />
        <rect x="110" y="70" width="8" height="242" />
        <rect x="842" y="70" width="8" height="242" />
      </g>
      <!-- Lamps -->
      @for (x of [250, 470, 690]; track x) {
        <g>
          <path [attr.d]="'M' + x + ' 0 V 26'" stroke="var(--frame)" stroke-width="4" />
          <path
            [attr.d]="
              'M' + (x - 34) + ' 44 L' + (x - 14) + ' 24 H' + (x + 14) + ' L' + (x + 34) + ' 44 Z'
            "
            fill="var(--frame)"
          />
          <path
            [attr.d]="
              'M' + (x - 30) + ' 44 H' + (x + 30) + ' L' + (x + 104) + ' 312 H' + (x - 104) + ' Z'
            "
            fill="var(--beam)"
            [attr.opacity]="working() ? 0.26 : 0.12"
            class="shop-light"
          />
        </g>
      }
      <!-- Clock with the time of the story -->
      <g>
        <rect x="196" y="82" width="92" height="42" rx="6" fill="#12262a" />
        <text x="242" y="111" text-anchor="middle" font-size="24" font-weight="700" fill="#ffc44d">
          {{ time() }}
        </text>
      </g>
      <!-- Shelf of parts: the empty place is the missing disc -->
      <g transform="translate(640 84)">
        <path d="M0 0 V 228 M 116 0 V 228" stroke="#12262a" stroke-width="7" />
        <path d="M-4 44 H 120 M -4 104 H 120" stroke="#12262a" stroke-width="7" />
        <g fill="#c98a4b">
          <rect x="10" y="16" width="30" height="24" rx="2" />
          <rect x="44" y="10" width="26" height="30" rx="2" fill="#b67739" />
          <rect x="76" y="20" width="30" height="20" rx="2" />
        </g>
        @for (place of [0, 1]; track place) {
          <g [attr.transform]="'translate(' + (32 + place * 50) + ' 80)'">
            @if (stock() > place) {
              <circle r="19" fill="#dfe7ea" />
              <circle r="8" fill="#5c7478" />
              <circle r="13.5" fill="none" stroke="#a9b9bd" stroke-width="2" />
            } @else {
              <circle r="18" fill="none" stroke="#ff9d6e" stroke-width="3" stroke-dasharray="6 5" />
            }
          </g>
        }
      </g>
      <!-- Tool chest -->
      <g transform="translate(152 212)">
        <rect width="96" height="92" rx="6" fill="#d9482b" />
        <path d="M8 24 H 88 M 8 46 H 88 M 8 68 H 88" stroke="#8f2a16" stroke-width="3" />
        <g fill="#ffd9c9">
          <rect x="36" y="10" width="24" height="5" rx="2" />
          <rect x="36" y="32" width="24" height="5" rx="2" />
          <rect x="36" y="54" width="24" height="5" rx="2" />
          <rect x="36" y="76" width="24" height="5" rx="2" />
        </g>
        <circle cx="18" cy="96" r="8" fill="#12262a" />
        <circle cx="78" cy="96" r="8" fill="#12262a" />
      </g>
      <!-- Floor -->
      <rect y="312" width="960" height="68" fill="var(--floor)" />
      <rect y="312" width="960" height="6" fill="var(--edge)" />
      <g fill="#f2b705">
        @for (x of stripes; track x) {
          <path [attr.d]="'M' + x + ' 356 l 16 -14 h 18 l -16 14 Z'" />
        }
      </g>
      <!-- Lift -->
      <g fill="#f2b705">
        <rect x="356" y="96" width="16" height="218" />
        <rect x="574" y="96" width="16" height="218" />
      </g>
      <g fill="#b98900">
        <rect x="346" y="306" width="36" height="10" rx="2" />
        <rect x="564" y="306" width="36" height="10" rx="2" />
      </g>
      <g class="shop-move" [style.transform]="up() ? 'translateY(-96px)' : 'none'">
        <rect x="350" y="288" width="246" height="9" rx="3" fill="#12262a" />
      </g>
      <!-- Truck -->
      <g class="shop-move" [style.transform]="truck()">
        <rect x="0" y="152" width="212" height="122" rx="6" fill="#f4f7f8" />
        <rect y="226" width="212" height="14" fill="#1b9ad6" />
        <text x="106" y="204" text-anchor="middle" font-size="34" font-weight="700" fill="#0b3a6e">
          EJ-101
        </text>
        <path
          d="M 216 274 V 178 H 268 Q 280 178 286 190 L 304 226 Q 322 230 322 246 V 274 Z"
          fill="#1b9ad6"
        />
        <path d="M 232 190 H 264 Q 271 190 275 198 L 288 224 H 232 Z" fill="#cfeaf5" />
        <rect x="310" y="240" width="12" height="12" rx="3" fill="#ffe08a" />
        <rect x="-4" y="270" width="330" height="10" rx="3" fill="#17363b" />
        <g transform="translate(58 284)">
          <circle r="28" fill="#14272a" />
          <circle r="12" fill="#c3d0d3" />
        </g>
        <!-- Front brake: seen once the wheel is off -->
        <g transform="translate(266 284)">
          <circle
            r="19"
            class="shop-disc"
            [attr.fill]="place() === 'repaired' ? '#dfe7ea' : '#ff6b3d'"
          />
          <circle r="7" fill="#3c5357" />
          @if (!up()) {
            <circle r="28" fill="#14272a" />
            <circle r="12" fill="#c3d0d3" />
          }
        </g>
        @if (place() === 'door') {
          <g stroke="#ff6b3d" stroke-width="5" stroke-linecap="round" fill="none">
            <path d="M 304 268 q 8 14 0 28" />
            <path d="M 318 262 q 13 20 0 40" />
          </g>
        }
      </g>
      @if (up()) {
        <!-- The wheel on the floor, and the mechanic at the brake -->
        <g transform="translate(646 284)">
          <circle r="28" fill="#14272a" />
          <circle r="12" fill="#c3d0d3" />
        </g>
        <g transform="translate(524 206)">
          <path d="M 4 108 V 66 M 28 108 V 66" stroke="#1d3f8a" stroke-width="13" />
          <rect x="-4" y="26" width="40" height="48" rx="11" fill="#2856b8" />
          <path
            d="M 30 38 L 44 18"
            stroke="#2856b8"
            stroke-width="11"
            stroke-linecap="round"
            [class.shop-arm]="working()"
          />
          <circle cx="16" cy="10" r="13" fill="#b9794f" />
          <path d="M 2 8 Q 4 -8 18 -7 Q 30 -6 31 5 L 40 8 H 2 Z" fill="#d9482b" />
        </g>
      }
      <!-- The delivery with the missing disc -->
      @if (delivery() !== 'none') {
        <g
          class="shop-delivery"
          [style.transform]="delivery() === 'here' ? 'translateX(0)' : 'translateX(230px)'"
        >
          <rect x="704" y="264" width="54" height="42" rx="3" fill="#c98a4b" />
          <path d="M 731 264 V 306" stroke="#f0d3a8" stroke-width="7" />
          <path d="M 694 309 H 768 V 246" fill="none" stroke="#12262a" stroke-width="6" />
          <circle cx="708" cy="315" r="7" fill="#12262a" />
          <circle cx="754" cy="315" r="7" fill="#12262a" />
        </g>
      }
    </svg>
  `,
})
export class WorkshopScene {
  readonly place = input.required<TruckPlace>();
  readonly stock = input.required<number>();
  readonly delivery = input.required<Delivery>();
  readonly working = input.required<boolean>();
  readonly time = input.required<string>();

  protected readonly stripes = Array.from({ length: 28 }, (_, i) => i * 36 - 12);
  protected readonly truck = computed(() => TRUCK[this.place()]);
  protected readonly up = computed(() => ['lifted', 'repaired'].includes(this.place()));
}

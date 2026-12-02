import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';

export type DayPart = 'morning' | 'afternoon' | 'night';

export function dayPartFor(hour: number): DayPart {
  if (hour >= 5 && hour < 12) {
    return 'morning';
  }
  return hour >= 12 && hour < 19 ? 'afternoon' : 'night';
}

const GREETINGS: Record<DayPart, string> = {
  morning: 'Buenos días',
  afternoon: 'Buenas tardes',
  night: 'Buenas noches',
};

const SUN_PATH =
  'M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z';
const MOON_PATH =
  'M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z';

/** Re-check the clock this often, so a page left open switches greeting on the hour. */
const TICK_MS = 60_000;

/**
 * Time-of-day greeting above the home hero title. The icon follows the day too: a morning sun,
 * an orange afternoon sun and a moon at night. It updates itself while the page stays open.
 */
@Component({
  selector: 'app-hero-greeting',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex items-center gap-2 text-base font-medium text-hero-body' },
  template: `
    <svg
      class="h-5 w-5 shrink-0"
      [class]="iconColor()"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.75"
      aria-hidden="true"
    >
      <path stroke-linecap="round" stroke-linejoin="round" [attr.d]="iconPath()" />
    </svg>
    <span>{{ greeting() }}</span>
  `,
})
export class HeroGreeting {
  private readonly hour = signal(new Date().getHours());

  protected readonly dayPart = computed(() => dayPartFor(this.hour()));
  protected readonly greeting = computed(() => GREETINGS[this.dayPart()]);
  protected readonly iconPath = computed(() => (this.dayPart() === 'night' ? MOON_PATH : SUN_PATH));
  protected readonly iconColor = computed(() => {
    switch (this.dayPart()) {
      case 'morning':
        return 'text-amber-500';
      case 'afternoon':
        return 'text-orange-500';
      default:
        return 'text-sky-400 dark:text-sky-300';
    }
  });

  constructor() {
    const timer = setInterval(() => this.hour.set(new Date().getHours()), TICK_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}

import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';

/** How long the "copied" check stays before the link icon comes back. */
const COPIED_MS = 2000;

/**
 * "Copiar enlace" next to a heading: copies the address of this exact section (page + #anchor),
 * so someone can send "mira el paso 3" by WhatsApp or Teams and the link opens right there.
 *
 * Quiet until needed: it shows when the heading's `group/heading` is hovered or the button has
 * focus, and always on touch screens (no hover there). It is not printed.
 */
@Component({
  selector: 'app-copy-link',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex shrink-0 print:hidden' },
  template: `
    <button
      type="button"
      (click)="copy()"
      [attr.aria-label]="'Copiar enlace a: ' + label()"
      [title]="copied() ? '¡Enlace copiado!' : 'Copiar enlace a esta sección'"
      class="relative inline-flex h-7 w-7 items-center justify-center rounded-md text-subtle opacity-0 transition duration-150 group-hover/heading:opacity-100 hover:bg-surface-hover hover:text-accent focus:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 pointer-coarse:opacity-100"
      [class.opacity-100]="copied()"
      [class.text-emerald-500]="copied()"
    >
      @if (copied()) {
        <svg
          class="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          aria-hidden="true"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" />
        </svg>
        <span
          class="pointer-events-none absolute top-full left-1/2 z-20 mt-1 -translate-x-1/2 rounded-md bg-heading px-2 py-1 text-xs font-medium whitespace-nowrap text-surface shadow-md motion-safe:animate-[fade-in-up_200ms_ease-out]"
          aria-hidden="true"
          >¡Enlace copiado!</span
        >
      } @else {
        <svg
          class="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244"
          />
        </svg>
      }
    </button>
    <span class="sr-only" aria-live="polite">{{ copied() ? 'Enlace copiado' : '' }}</span>
  `,
})
export class CopyLink {
  /** Anchor of the section (without "#"). */
  readonly fragment = input.required<string>();
  /** What the link points to, for screen readers ("Copiar enlace a: Renovar un contrato"). */
  readonly label = input.required<string>();

  protected readonly copied = signal(false);
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected async copy(): Promise<void> {
    const url = new URL(window.location.href);
    // Without `?rol=…`: whoever receives the link may have another role.
    url.search = '';
    url.hash = this.fragment();
    const text = url.toString();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // No Clipboard API (old browser or http): the classic hidden-textarea copy.
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    this.copied.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.copied.set(false), COPIED_MS);
  }
}

import { DOCUMENT } from '@angular/common';
import { Injectable, effect, inject, signal } from '@angular/core';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'estevez-academy-theme';
const DARK_CLASS = 'dark';
const CHANGING_CLASS = 'theme-changing';

/** A point of the window, in pixels. */
interface Point {
  readonly x: number;
  readonly y: number;
}

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);

  private readonly themeSignal = signal<Theme>(this.readInitialTheme());
  readonly theme = this.themeSignal.asReadonly();
  private painted = false;

  constructor() {
    effect(() => {
      const theme = this.themeSignal();
      this.show(theme);
      localStorage.setItem(STORAGE_KEY, theme);
    });
  }

  /** Changes the theme. With `from` (the button), the new one opens from that point of the window. */
  toggle(from?: Point): void {
    const { style } = this.document.documentElement;
    if (from) {
      style.setProperty('--theme-x', `${from.x}px`);
      style.setProperty('--theme-y', `${from.y}px`);
    }
    this.themeSignal.update((current) => (current === 'dark' ? 'light' : 'dark'));
  }

  setTheme(theme: Theme): void {
    this.themeSignal.set(theme);
  }

  /** The first time just paints it; later changes are revealed, unless the reader prefers calm. */
  private show(theme: Theme): void {
    const isDark = this.document.documentElement.classList.contains(DARK_CLASS);
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? true;
    const changes = this.painted && isDark !== (theme === 'dark');
    this.painted = true;
    if (!changes || calm || !this.document.startViewTransition) {
      this.paint(theme);
      return;
    }
    const reveal = this.document.startViewTransition(() => this.paint(theme));
    // Rejected when another change arrives first or the tab is hidden: the theme is painted anyway.
    reveal.ready.catch(() => undefined);
  }

  /** Every color at once (see `.theme-changing` in `styles.css`). */
  private paint(theme: Theme): void {
    const root = this.document.documentElement;
    root.classList.add(CHANGING_CLASS);
    root.classList.toggle(DARK_CLASS, theme === 'dark');
    // Reading a size applies the new colors now, while the transitions are off.
    root.getBoundingClientRect();
    root.classList.remove(CHANGING_CLASS);
  }

  private readInitialTheme(): Theme {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
}

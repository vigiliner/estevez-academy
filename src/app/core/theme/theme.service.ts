import { DOCUMENT } from '@angular/common';
import { Injectable, effect, inject, signal } from '@angular/core';
import { Point, themeMosaic } from './theme-mosaic';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'estevez-academy-theme';
const DARK_CLASS = 'dark';
const CHANGING_CLASS = 'theme-changing';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);

  private readonly themeSignal = signal<Theme>(this.readInitialTheme());
  readonly theme = this.themeSignal.asReadonly();
  private painted = false;
  private last: ViewTransition | null = null;
  /** Where the change opens from: the button that was pressed. */
  private from: Point | null = null;
  private mosaic: HTMLStyleElement | null = null;

  constructor() {
    effect(() => {
      const theme = this.themeSignal();
      this.show(theme);
      localStorage.setItem(STORAGE_KEY, theme);
    });
  }

  toggle(from?: Element): void {
    const box = from?.getBoundingClientRect();
    this.from = box ? { x: box.x + box.width / 2, y: box.y + box.height / 2 } : null;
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
    const { dataset } = this.document.documentElement;
    this.cutMosaic();
    dataset['reveal'] = 'theme';
    const reveal = this.document.startViewTransition(() => this.paint(theme));
    // Rejected when another change arrives first or the tab is hidden: the theme is painted anyway.
    reveal.ready.catch(() => undefined);
    this.last = reveal;
    // Other changes of the page (a practice that opens) have their own look.
    void reveal.finished.finally(() => {
      if (this.last === reveal) delete dataset['reveal'];
    });
  }

  /**
   * The triangles depend on the window and the button, so their keyframes are written for each
   * change. They are plain CSS on purpose: Chrome crashes when a change interrupts a script
   * animation (`animate()`) of a view transition.
   */
  private cutMosaic(): void {
    const { clientWidth: width, clientHeight: height } = this.document.documentElement;
    this.mosaic ??= this.document.head.appendChild(this.document.createElement('style'));
    this.mosaic.textContent = themeMosaic({ width, height }, this.from ?? { x: width, y: 0 });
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

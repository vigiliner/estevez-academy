import { Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'estevez-academy-read-sections';

/**
 * Which doc/manual sections the reader has already read, kept in this browser (`localStorage`) so
 * the sidebar can tick them off and show "3 de 6 leídas" per group across visits. A section is
 * identified by its page and anchor, e.g. `/productos/odoo-reclutamiento#func-roles-de-usuario`.
 */
@Injectable({ providedIn: 'root' })
export class ReadingProgressService {
  private readonly readSignal = signal<ReadonlySet<string>>(this.load());
  readonly read = this.readSignal.asReadonly();

  static sectionKey(routerLink: readonly string[], fragment: string): string {
    return `${routerLink.join('/')}#${fragment}`;
  }

  markRead(key: string): void {
    if (this.readSignal().has(key)) {
      return;
    }
    this.readSignal.update((current) => new Set(current).add(key));
    this.save();
  }

  /** Forgets the given sections (e.g. every section of one product) so they read as new again. */
  reset(keys: readonly string[]): void {
    const next = new Set(this.readSignal());
    keys.forEach((key) => next.delete(key));
    this.readSignal.set(next);
    this.save();
  }

  private load(): ReadonlySet<string> {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      return new Set(Array.isArray(parsed) ? parsed.filter((key) => typeof key === 'string') : []);
    } catch {
      return new Set();
    }
  }

  private save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...this.readSignal()]));
    } catch {
      // Private mode or full storage: progress still works for this visit, it just isn't kept.
    }
  }
}

import { Component, computed, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PracticeStage } from './practice-stage';
import { PracticeStep } from './practice-ui';

const STEPS: PracticeStep[] = [
  { id: 'a', mark: '10:00', title: 'Primero', text: 'Haz esto.' },
  { id: 'b', mark: '11:00', title: 'Segundo', text: 'Ahora esto.' },
];

@Component({
  imports: [PracticeStage],
  template: `<app-practice-stage
    title="Prueba"
    teaser="Algo va a pasar."
    note="Nada es real."
    [steps]="steps"
    [step]="step()"
    [done]="done()"
    [slips]="slips()"
    [notice]="notice()"
    [ending]="{ title: 'Fin', clean: 'Sin errores.', again: 'Otra vez.' }"
    (restarted)="done.set([])"
  >
    <p preview>Vista</p>
    <p scene>Escena</p>
    <p panel>Controles</p>
  </app-practice-stage>`,
})
class Host {
  readonly steps = STEPS;
  readonly done = signal<string[]>([]);
  readonly step = computed<PracticeStep | null>(() => STEPS[this.done().length] ?? null);
  readonly slips = signal(0);
  readonly notice = signal('');
}

describe('PracticeStage', () => {
  let fixture: ComponentFixture<Host>;
  let host: HTMLElement;
  let dialog: HTMLDialogElement;
  const showModal = vi.fn();
  const close = vi.fn();
  const read = (selector: string) =>
    host.querySelector(selector)?.textContent?.replaceAll(/\s+/g, ' ').trim() ?? '';
  const click = (selector: string) => {
    host.querySelector<HTMLElement>(selector)!.click();
    fixture.detectChanges();
  };

  beforeEach(() => {
    showModal.mockReset();
    close.mockReset();
    fixture = TestBed.createComponent(Host);
    host = fixture.nativeElement;
    fixture.detectChanges();
    dialog = host.querySelector('dialog')!;
    Object.assign(dialog, { showModal, close });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(document, 'startViewTransition');
  });

  it('opens in a window, and closes with its button or with Escape', () => {
    click('[data-start]');
    expect(showModal).toHaveBeenCalledTimes(1);
    click('[data-close]');
    expect(close).toHaveBeenCalledTimes(1);
    click('[data-start]');
    const escape = new Event('cancel', { cancelable: true });
    dialog.dispatchEvent(escape);
    expect(escape.defaultPrevented).toBe(true);
    expect(close).toHaveBeenCalledTimes(2);
    dialog.dispatchEvent(new Event('cancel'));
    expect(close).toHaveBeenCalledTimes(2);
  });

  it('remembers on the card how far the reader went', () => {
    expect(read('[data-start]')).toBe('Empezar la práctica');
    expect(host.textContent).toContain('2 momentos');
    fixture.componentInstance.done.set(['a']);
    fixture.detectChanges();
    expect(read('[data-start]')).toBe('Continuar la práctica');
    expect(host.textContent).toContain('1 de 2 momentos');
    expect(read('[aria-current="step"]')).toContain('Segundo');
    click('[title="Empezar de nuevo"]');
    expect(read('[aria-current="step"]')).toContain('Primero');
  });

  it('says how it ended, with and without mistakes', () => {
    fixture.componentInstance.done.set(['a', 'b']);
    fixture.detectChanges();
    expect(read('[data-start]')).toBe('Ver el resultado');
    expect(read('[data-end]')).toContain('Sin errores.');
    fixture.componentInstance.slips.set(1);
    fixture.detectChanges();
    expect(read('[data-end]')).toContain('con 1 tropiezo. Otra vez.');
  });

  it('answers where it said that nothing is real', () => {
    expect(host.textContent).toContain('Nada es real.');
    fixture.componentInstance.notice.set('Bien hecho.');
    fixture.detectChanges();
    expect(read('[data-notice]')).toBe('Bien hecho.');
    expect(host.textContent).not.toContain('Nada es real.');
  });

  it('grows out of its card, and only then lets go of the name they share', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    let finish = () => undefined as void;
    const names: string[] = [];
    const nameOf = (element: Element) =>
      (element as HTMLElement).style.getPropertyValue('view-transition-name');
    const start = vi.fn((change: () => void) => {
      const card = host.querySelector('[data-start]')!.closest('.grid')!;
      names.push(nameOf(card));
      change();
      names.push(nameOf(dialog));
      return {
        ready: Promise.reject(new Error('skipped')),
        finished: new Promise<void>((resolve) => (finish = resolve)),
      };
    });
    Object.assign(document, { startViewTransition: start });
    click('[data-start]');
    expect(start).toHaveBeenCalledTimes(1);
    expect(showModal).toHaveBeenCalledTimes(1);
    finish();
    await Promise.resolve();
    await Promise.resolve();
    fixture.detectChanges();
    expect(nameOf(dialog)).toBe('');
    // jsdom may not know the property: then both are empty, never different.
    expect(names[0]).toBe(names[1]);
  });
});

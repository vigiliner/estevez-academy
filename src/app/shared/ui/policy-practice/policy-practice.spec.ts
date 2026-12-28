import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PolicyPractice } from './policy-practice';
import { PAPER, PolicyForm, formError, suggestExpiry } from './policy-week';

describe('PolicyPractice', () => {
  let fixture: ComponentFixture<PolicyPractice>;
  let host: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(PolicyPractice);
    host = fixture.nativeElement;
    document.body.append(host);
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  const clean = (element: Element | null) =>
    element?.textContent?.replaceAll(/\s+/g, ' ').trim() ?? '';
  const read = (selector: string) => clean(host.querySelector(selector));
  const click = (label: string) => {
    const found = [...host.querySelectorAll<HTMLButtonElement>('dialog button')].find((one) =>
      clean(one).startsWith(label),
    );
    if (!found) throw new Error(`No hay botón «${label}»`);
    found.click();
    fixture.detectChanges();
  };
  const field = (name: string) => host.querySelector<HTMLInputElement>(`[data-field="${name}"]`)!;
  const type = (name: string, value: string) => {
    field(name).value = value;
    field(name).dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const now = () => clean(host.querySelector('li[aria-current="step"]'));

  const toForm = () => {
    click('EJ-103');
    click('Pedir hoy');
    click('Registrar renovación');
  };
  const fillIn = () => {
    type('expiresAt', PAPER.expiresAt);
    type('reference', 'pol-31882');
    type('cost', '$12,400.00'.replace('.00', ''));
    click('Adjuntar la póliza');
  };

  it('goes from the overdue unit to the renewed policy without a slip', () => {
    expect(now()).toContain('¿Qué unidad no debe salir hoy?');
    toForm();
    fillIn();
    click('Guardar');
    expect(read('app-policy-scene')).toContain('373');
    click('Sigue en el Historial');
    expect(host.querySelector('li[aria-current="step"]')).toBeNull();
    expect(read('[data-end]')).toContain('sin un solo tropiezo');
    expect(document.activeElement).toBe(host.querySelector('[data-end]'));
  });

  it('explains why another unit is not the first one', () => {
    click('EJ-101');
    expect(read('[data-notice]')).toContain('todavía está cubierta 12 días');
    click('EJ-104');
    expect(read('[data-notice]')).toContain('nadie lo ha capturado');
    expect(now()).toContain('¿Qué unidad no debe salir hoy?');
  });

  it('shows what waiting costs, and lets the reader go back', () => {
    click('EJ-103');
    click('Esperar');
    expect(read('[data-sheet]')).toContain('póliza vencida');
    expect(read('app-policy-scene')).not.toContain('PÓLIZA');
    expect(document.activeElement).toBe(host.querySelector('[data-back]'));
    click('Volver al 3 de marzo');
    expect(read('app-policy-scene')).toContain('PÓLIZA');
    expect(now()).toContain('A la EJ-101 le quedan 12 días');
  });

  it('does not let the previous policy be edited or deleted', () => {
    click('EJ-103');
    click('Dejar que Vigiliner');
    click('Pedir hoy');
    click('Editar');
    expect(read('[data-notice]')).toContain('perderías su número');
    click('Eliminar');
    expect(read('[data-notice]')).toContain('Sin registro');
    expect(now()).toContain('Llegó la póliza nueva');
  });

  it('suggests an end date that follows the first one until the reader writes it', () => {
    toForm();
    expect(field('expiresAt').value).toBe('2028-03-08');
    type('doneAt', '2027-03-10');
    expect(field('expiresAt').value).toBe('2028-03-10');
    type('expiresAt', '2028-03-15');
    type('doneAt', '2027-03-08');
    expect(field('expiresAt').value).toBe('2028-03-15');
  });

  it('says which field is wrong and takes the reader there', () => {
    toForm();
    click('Guardar');
    expect(read('[data-error]')).toContain('Esa fecha es una sugerencia');
    expect(field('expiresAt').getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(field('expiresAt'));
    fillIn();
    click('Quitar archivo');
    click('Guardar');
    expect(read('[data-error]')).toContain('Adjúntala');
    expect(read('[data-file]')).toBe('Sin archivos');
  });

  it('counts the slips and starts again from the beginning', () => {
    click('EJ-105');
    toForm();
    fillIn();
    click('Guardar');
    click('Se borró');
    click('Sigue en el Historial');
    expect(read('[data-end]')).toContain('2 tropiezos');
    click('Empezar de nuevo');
    expect(now()).toContain('¿Qué unidad no debe salir hoy?');
    toForm();
    expect(field('reference').value).toBe('');
    expect(field('expiresAt').value).toBe('2028-03-08');
  });
});

describe('the form of the policy', () => {
  const good: PolicyForm = { ...PAPER, attached: true };
  const wrong = (change: Partial<PolicyForm>) => formError({ ...good, ...change })?.field ?? null;

  it('accepts the paper as it is', () => expect(formError(good)).toBeNull());

  it('finds each mistake', () => {
    expect(wrong({ doneAt: '' })).toBe('doneAt');
    expect(wrong({ doneAt: '2027-03-09' })).toBe('doneAt');
    expect(wrong({ expiresAt: '2026-01-01' })).toBe('expiresAt');
    expect(wrong({ expiresAt: '' })).toBe('expiresAt');
    expect(wrong({ expiresAt: '2028-03-08' })).toBe('expiresAt');
    expect(wrong({ reference: '31882' })).toBe('reference');
    expect(wrong({ cost: '1240' })).toBe('cost');
    expect(wrong({ attached: false })).toBe('file');
  });

  it('suggests twelve months later, on the last day of a shorter month', () => {
    expect(suggestExpiry('2028-02-29')).toBe('2029-02-28');
    expect(suggestExpiry('')).toBe('');
  });
});

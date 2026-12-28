import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Access, DIRECTION, NEW_UNIT, YARD, canSee, judge } from './access-case';
import { AccessPractice } from './access-practice';

describe('AccessPractice', () => {
  let fixture: ComponentFixture<AccessPractice>;
  let host: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(AccessPractice);
    host = fixture.nativeElement;
    document.body.append(host);
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  const clean = (element: Element | null) =>
    element?.textContent?.replaceAll(/\s+/g, ' ').trim() ?? '';
  const read = (selector: string) => clean(host.querySelector(selector));
  const press = (tag: string, label: string) => {
    const found = [...host.querySelectorAll<HTMLElement>(tag)].find((one) =>
      clean(one).startsWith(label),
    );
    if (!found) throw new Error(`No hay «${label}»`);
    found.click();
    fixture.detectChanges();
  };
  const click = (label: string) => press('button', label);
  const mark = (label: string) => press('label', label);
  const now = () => read('li[aria-current="step"]');
  const lamps = () =>
    [...host.querySelectorAll('dialog [data-lit]')].map((lamp) => lamp.getAttribute('data-lit'));

  const toCheck = () => {
    click('Monitorista');
    mark('Flota vehicular');
    mark('Todas excepto estas');
    mark('EJ-101');
    click('Guardar cambios');
  };

  it('goes from the invitation to the last day without a slip', () => {
    expect(lamps()).toEqual([]);
    toCheck();
    expect(read('[data-notice]')).toContain('se encendió sola');
    expect(lamps()).toEqual(['EJ-102', 'EJ-103', 'EJ-104', 'EJ-106']);
    click('Solo mirar');
    click('Desactivar acceso');
    expect(read('app-access-scene')).toContain('EN PAUSA');
    expect(lamps()).toEqual([]);
    click('Revocar acceso');
    expect(read('app-access-scene')).toContain('SIN ACCESO');
    expect(host.querySelector('li[aria-current="step"]')).toBeNull();
    expect(read('[data-end]')).toContain('sin un solo tropiezo');
    expect(document.activeElement).toBe(host.querySelector('[data-end]'));
  });

  it('lights the yard while the reader decides, and says it with words', () => {
    click('Monitorista');
    expect(lamps()).toHaveLength(YARD.length);
    mark('Flota vehicular');
    expect(lamps()).not.toContain('EJ-105');
    expect(read('[data-seen]')).toBe('Hoy vería: EJ-101, EJ-102, EJ-103, EJ-104.');
    mark('Solo estas');
    expect(read('[data-seen]')).toContain('ninguna unidad');
    mark('EJ-102');
    expect(lamps()).toEqual(['EJ-102']);
    mark('EJ-102');
    expect(lamps()).toEqual([]);
  });

  it('shows what happens with the list that forgets the new truck, and lets the reader go back', () => {
    click('Monitorista');
    mark('Solo estas');
    for (const unit of ['EJ-102', 'EJ-103', 'EJ-104']) mark(unit);
    click('Guardar cambios');
    expect(read('[data-sheet]')).toContain('Dos semanas después');
    expect(read('app-access-scene')).toContain(NEW_UNIT.name);
    expect(lamps()).not.toContain(NEW_UNIT.name);
    expect(document.activeElement).toBe(host.querySelector('[data-back]'));
    click('Volver al primer día');
    expect(now()).toContain('Enciende solo lo que debe ver');
    expect(read('app-access-scene')).not.toContain(NEW_UNIT.name);
  });

  it('counts the slips and starts again from the beginning', () => {
    click('Admin de empresa');
    expect(read('[data-notice]')).toContain('Es más de lo que su trabajo pide');
    toCheck();
    click('Probar «Desactivar Unidad»');
    expect(read('[data-notice]')).toContain('No es una simulación');
    click('Solo mirar');
    click('Revocar acceso');
    expect(now()).toContain('vacaciones');
    click('Desactivar acceso');
    click('Revocar acceso');
    expect(read('[data-end]')).toContain('3 tropiezos');
    click('Empezar de nuevo');
    expect(now()).toContain('¿Con qué rol la invitas?');
    expect(lamps()).toEqual([]);
  });
});

describe('the access of a person', () => {
  const fleet: Access = { profile: 'fleet', scope: 'except', units: [DIRECTION] };

  it('includes the units that arrive later only with "Todas excepto estas"', () => {
    expect(judge(fleet).kind).toBe('right');
    expect(canSee(fleet, NEW_UNIT)).toBe(true);
    const only: Access = { ...fleet, scope: 'only', units: ['EJ-102', 'EJ-103', 'EJ-104'] };
    expect(judge(only).kind).toBe('later');
    expect(canSee(only, NEW_UNIT)).toBe(false);
  });

  it('says what is wrong with each other answer', () => {
    const why = (access: Partial<Access>) => judge({ ...fleet, ...access }).why;
    expect(why({ units: [] })).toContain('Elige al menos una unidad');
    expect(why({ profile: 'none' })).toContain('El generador sigue encendido');
    expect(why({ scope: 'all' })).toContain('Todavía vería la EJ-101');
    expect(why({ units: [DIRECTION, 'EJ-103'] })).toContain('La EJ-103 quedó a oscuras');
    expect(why({ profile: 'none', units: [DIRECTION, 'EJ-105'] })).toContain('próximo generador');
  });
});

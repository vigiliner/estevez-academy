import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EXCESS, JUSTIFIED, WEEK, measureError } from './fuel-case';
import { FuelPractice } from './fuel-practice';

describe('FuelPractice', () => {
  let fixture: ComponentFixture<FuelPractice>;
  let host: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(FuelPractice);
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
  const setLevel = (liters: number) => {
    const slider = host.querySelector<HTMLInputElement>('input[type="range"]')!;
    slider.value = String(liters);
    slider.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const now = () => clean(host.querySelector('li[aria-current="step"]'));

  const toAsk = () => {
    click('EJ-101');
    setLevel(JUSTIFIED);
    click('Comprobar');
    click('Jueves, 07:11');
  };

  it('goes from the red light to the limit of the card without a slip', () => {
    expect(now()).toContain('¿Por cuál unidad empiezas?');
    toAsk();
    expect(read('[data-notice]')).toContain('Doble carga');
    click('Pedir los tickets');
    click('Cambiar el límite en Efectinet');
    expect(host.querySelector('li[aria-current="step"]')).toBeNull();
    expect(read('app-fuel-scene')).toContain('240');
    expect(read('[data-end]')).toContain('sin un solo tropiezo');
    expect(document.activeElement).toBe(host.querySelector('[data-end]'));
  });

  it('explains why the others are not the first ones', () => {
    click('EJ-104');
    expect(read('[data-notice]')).toContain('cargar mucho no es un problema');
    click('EJ-105');
    expect(read('[data-notice]')).toContain('faltan lecturas');
    expect(now()).toContain('¿Por cuál unidad empiezas?');
  });

  it('moves the level of the tank and paints the liters without an explanation', () => {
    click('EJ-101');
    setLevel(70);
    expect(read('app-fuel-scene')).toContain('70 litros');
    expect(read('app-fuel-scene')).not.toContain('28 L');
    click('Comprobar');
    expect(read('[data-notice]')).toContain('Baja el nivel');
    setLevel(JUSTIFIED);
    click('Comprobar');
    expect(read('app-fuel-scene')).toContain('28 L');
    click('Martes');
    click('Jueves, 07:05');
    expect(read('[data-notice]')).toContain('Mira la que sigue');
  });

  it('shows what silence costs, and lets the reader go back', () => {
    toAsk();
    click('Dejarlo pasar');
    expect(read('[data-sheet]')).toContain('Cuatro semanas después');
    expect(document.activeElement).toBe(host.querySelector('[data-back]'));
    click('Volver al lunes');
    expect(now()).toContain('¿Y ahora?');
  });

  it('counts the slips and starts again from the beginning', () => {
    toAsk();
    click('Descontarle');
    expect(read('[data-notice]')).toContain('no acusaciones');
    click('Pedir los tickets');
    click('Escribir 240');
    expect(read('[data-notice]')).toContain('no cambia nada en Efecticard');
    click('Dejar la unidad');
    click('Cambiar el límite');
    expect(read('[data-end]')).toContain('3 tropiezos');
    click('Empezar de nuevo');
    expect(now()).toContain('¿Por cuál unidad empiezas?');
    expect(read('app-fuel-scene')).toContain('10 litros');
  });
});

describe('the liters of the week', () => {
  it('leaves out exactly the repeated load', () => {
    expect(EXCESS).toBe(28);
    expect(WEEK.km / WEEK.liters).toBeLessThan(0.8 * WEEK.min);
  });

  it('says which way to go', () => {
    expect(measureError(JUSTIFIED)).toBeNull();
    expect(measureError(30)).toContain('Sube el nivel');
    expect(measureError(60)).toContain('Baja el nivel');
    expect(measureError(WEEK.liters)).toContain('Eso es lo que cargó');
  });
});

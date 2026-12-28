import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ORDER_ACTIONS, DETOURS, exitError } from './workshop-day';
import { DELIVERY_MS, WorkshopPractice } from './workshop-practice';

describe('WorkshopPractice', () => {
  let fixture: ComponentFixture<WorkshopPractice>;
  let host: HTMLElement;

  beforeEach(() => {
    vi.useFakeTimers();
    fixture = TestBed.createComponent(WorkshopPractice);
    host = fixture.nativeElement;
    document.body.append(host);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
  });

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
  const pick = (label: string) => {
    const option = [...host.querySelectorAll('label')].find((one) => clean(one) === label);
    option!.querySelector('input')!.click();
    fixture.detectChanges();
  };
  const type = (value: string) => {
    const input = host.querySelector<HTMLInputElement>('[data-odometer]')!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const now = () => clean(host.querySelector('li[aria-current="step"]'));

  const convert = () => {
    click('Convertir en orden de trabajo');
    pick('Urgente');
    pick('Unidad fuera de servicio');
    click('Crear orden');
  };
  const start = () => {
    convert();
    click('Aprobar');
    click('Programar');
    pick('Hoy, 12:00');
    pick('Taller propio, patio norte');
    click('Confirmar');
    click('Iniciar trabajo');
  };
  const pause = () => {
    start();
    click('Agregar 2 discos');
    click('En espera de refacciones');
  };
  const send = () => {
    pause();
    click('Nueva requisición');
    click('Enviar a aprobación');
    click('Aprobar');
    click('Marcar enviada a compras');
  };
  const receive = () => {
    send();
    vi.advanceTimersByTime(DELIVERY_MS);
    fixture.detectChanges();
    click('Marcar recibida');
  };
  const refit = () => {
    receive();
    click('Uno, hasta que registre');
    click('Reanudar');
    click('Agregar 2 discos');
    click('Terminar');
  };

  it('takes the unit from the report to the road without a slip', () => {
    refit();
    type('48,241');
    click('Confirmar');
    expect(read('[data-status]')).toBe('Terminada');
    expect(read('[data-unit]')).toBe('En mantenimiento');
    click('Cerrar orden');
    expect(read('[data-status]')).toBe('Cerrada');
    expect(read('[data-unit]')).toBe('Asignado');
    expect(read('[data-end]')).toContain('sin un solo tropiezo');
    expect(document.activeElement).toBe(host.querySelector('[data-end]'));
    expect(now()).toBe('');
  });

  it('explains why a report of brakes is not discarded, and lets it be reviewed first', () => {
    click('Descartar');
    expect(read('[data-notice]')).toContain('termina el reporte');
    click('Poner en revisión');
    expect(read('[data-status]')).toBe('En revisión');
    click('Poner en revisión');
    expect(read('[data-notice]')).toContain('Ya está en revisión');
    expect(now()).toContain('11:20');
  });

  it('asks for an urgent order that takes the unit out of service', () => {
    click('Convertir en orden de trabajo');
    expect(document.activeElement).toBe(host.querySelector('[data-dialog]'));
    click('Crear orden');
    expect(read('[data-error]')).toContain('Con prioridad Media');
    pick('Alta');
    click('Crear orden');
    expect(read('[data-error]')).toContain('Unidad fuera de servicio');
    click('Volver');
    expect(host.querySelector('[data-dialog]')).toBeNull();
    expect(read('[data-status]')).toBe('Nuevo');
  });

  it('does not schedule without a date and a workshop, nor leaves the brakes for Friday', () => {
    convert();
    expect(read('[data-status]')).toBe('Pendiente de aprobación');
    click('Aprobar');
    click('Programar');
    click('Confirmar');
    expect(read('[data-error]')).toBe('Indica fecha y taller');
    pick('El viernes, 09:00');
    pick('Frenos y Suspensiones del Centro');
    click('Confirmar');
    expect(read('[data-error]')).toContain('no puede circular');
  });

  it('never lets the unit leave without its two discs', () => {
    start();
    click('Agregar 2 discos');
    expect(host.textContent).toContain('Existencia insuficiente de Disco de freno (hay 1)');
    click('Terminar');
    expect(read('[data-notice]')).toContain('sin frenos');
    click('Nueva requisición');
    expect(read('[data-notice]')).toContain('Primero pon la orden');
    click('En espera de refacciones');
    click('Reanudar');
    expect(read('[data-notice]')).toContain('Todavía falta un disco');
  });

  it('receives the part when it arrives, and records its entry apart', () => {
    send();
    click('Marcar recibida');
    expect(read('[data-notice]')).toContain('Todavía no llega');
    vi.advanceTimersByTime(DELIVERY_MS);
    fixture.detectChanges();
    click('Marcar recibida');
    expect(read('[data-request-status]')).toBe('Recibida');
    click('Dos: al marcarla');
    expect(read('[data-notice]')).toContain('no mueve el inventario');
    expect(host.textContent).toContain('En el inventario hay 1');
    click('Uno, hasta que registre');
    expect(host.textContent).toContain('En el inventario hay 2');
  });

  it('compares the odometer with the dashboard, and does not wait for parts it has', () => {
    refit();
    type('no sé');
    click('Confirmar');
    expect(read('[data-error]')).toBe('Odómetro inválido');
    type('48214');
    click('Confirmar');
    expect(read('[data-error]')).toContain('cifra por cifra');
    click('Volver');
    click('En espera de refacciones');
    expect(read('[data-notice]')).toContain('Ya no falta ninguna pieza');
  });

  it('starts the day again', () => {
    pause();
    click('Empezar de nuevo');
    expect(read('[data-status]')).toBe('Nuevo');
    expect(now()).toContain('11:20');
    expect(host.textContent).not.toContain('Bitácora');
  });

  it('counts the slips at the end', () => {
    click('Descartar');
    refit();
    type('48241');
    click('Confirmar');
    click('Reabrir');
    click('Cerrar orden');
    expect(read('[data-end]')).toContain('con 2 tropiezos');
  });

  it('has an answer for every button of an order', () => {
    const moves = ['approve', 'schedule', 'start', 'wait', 'resume', 'finish', 'close'];
    for (const { id } of Object.values(ORDER_ACTIONS).flat()) {
      expect(moves.includes(id) || !!DETOURS[id], id).toBe(true);
    }
    expect(exitError('48 241')).toBeNull();
  });
});

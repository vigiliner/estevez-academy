import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CONFIRM_MS, FleetPractice, SEND_MS } from './fleet-practice';
import { odometerError } from './practice-fleet';

describe('FleetPractice', () => {
  let fixture: ComponentFixture<FleetPractice>;
  let host: HTMLElement;

  beforeEach(() => {
    vi.useFakeTimers();
    fixture = TestBed.createComponent(FleetPractice);
    host = fixture.nativeElement;
    document.body.append(host);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
  });

  const text = () => host.textContent?.replaceAll(/\s+/g, ' ') ?? '';
  const button = (label: string) => {
    const found = [...host.querySelectorAll<HTMLButtonElement>('button:not([tabindex])')].find(
      (one) => one.textContent?.replaceAll(/\s+/g, ' ').trim().startsWith(label),
    );
    if (!found) throw new Error(`No hay botón «${label}»`);
    return found;
  };
  const click = (label: string) => {
    button(label).click();
    fixture.detectChanges();
  };
  const write = (selector: string, value: string) => {
    const input = host.querySelector<HTMLInputElement>(selector)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    return input;
  };
  const wait = (ms: number) => {
    vi.advanceTimersByTime(ms);
    fixture.detectChanges();
  };
  const findAndWait = () => {
    click('EJ-104');
    click('EJ-101');
    click('Desactivar Unidad');
    click('Cancelar');
  };
  const lock = () => {
    click('EJ-103');
    click('Desactivar Unidad');
    click('Continuar');
    write('[data-word]', 'CONFIRMAR');
    click('Confirmar');
  };

  it('finishes the four challenges in order', () => {
    expect(text()).toContain('Reto 1 de 4');
    click('EJ-104');
    expect(text()).toContain('Reto 2 de 4');

    click('EJ-101');
    click('Desactivar Unidad');
    expect(text()).toContain("'EJ-101' se encuentra en movimiento a 62 km/h");
    click('Cancelar');
    expect(text()).toContain('Cancelar fue lo correcto');

    lock();
    expect(text()).toContain('Enviando');
    expect(button('Desactivar Unidad').disabled).toBe(true);
    wait(SEND_MS);
    expect(text()).toContain('En ruta');
    wait(CONFIRM_MS);
    expect(text()).toContain('Motor bloqueado');
    expect(text()).toContain('Reto 4 de 4');

    click('Activar Unidad');
    write('[data-odometer]', '120,512');
    click('Continuar');
    wait(SEND_MS + CONFIRM_MS);
    expect(text()).toContain('120,512 km');
    expect(text()).toContain('Completaste los cuatro retos');
  });

  it('asks to type the word: it cannot be pasted nor half written', () => {
    click('EJ-103');
    click('Desactivar Unidad');
    click('Continuar');
    const input = write('[data-word]', 'confirmar');
    expect(document.activeElement).toBe(input);
    expect(button('Confirmar').disabled).toBe(true);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    const paste = new Event('paste', { cancelable: true });
    input.dispatchEvent(paste);
    fixture.detectChanges();
    expect(paste.defaultPrevented).toBe(true);
    expect(text()).toContain('No se puede pegar');
    expect(text()).not.toContain('Historial de comandos');
  });

  it('explains the danger to whoever stops a moving unit, and sends nothing', () => {
    click('EJ-101');
    click('Desactivar Unidad');
    click('Continuar');
    write('[data-word]', 'CONFIRMAR');
    click('Confirmar');
    expect(text()).toContain('pudo haber un accidente');
    expect(text()).not.toContain('Historial de comandos');
  });

  it('checks the odometer like Vigiliner, or lets it be skipped', () => {
    findAndWait();
    lock();
    wait(SEND_MS + CONFIRM_MS);
    click('Activar Unidad');
    const input = write('[data-odometer]', '100');
    click('Continuar');
    expect(text()).toContain('No puede ser menor al último registrado (120,480 km)');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    click('Omitir');
    expect(text()).toContain('queda en «Pendientes de odómetro»');
    expect(odometerError('12.5', 0)).toBe('Debe ser un número entero de km');
  });

  it('confirms the other actions, and Escape cancels', () => {
    click('EJ-102');
    click('Activar alarma');
    expect(text()).toContain("¿Desea activar alarma para 'EJ-102'?");
    host
      .querySelector('[data-dialog]')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(host.querySelector('[data-dialog]')).toBeNull();
    click('Solicitar posición');
    click('Confirmar');
    wait(SEND_MS + CONFIRM_MS);
    expect(text()).toContain('Solicitar posición: confirmado en la EJ-102');
  });

  it('opens a unit from the map, goes back to the fleet and starts again', () => {
    const camera = () => host.querySelector<HTMLElement>('.practice-camera')!.style.transform;
    host.querySelector<HTMLButtonElement>('button[tabindex="-1"]')!.click();
    fixture.detectChanges();
    expect(camera()).toContain('scale(1.7)');
    click('Ver toda la flota');
    expect(camera()).toBe('none');
    click('EJ-104');
    click('Empezar de nuevo');
    expect(text()).toContain('Reto 1 de 4');
  });
});

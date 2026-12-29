import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CONFIRM_MS, FleetPractice, PARKING, PARKING_STEP_MS, SEND_MS } from './fleet-practice';
import { odometerError } from './practice-shift';

describe('FleetPractice', () => {
  let fixture: ComponentFixture<FleetPractice>;
  let host: HTMLElement;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    fixture = TestBed.createComponent(FleetPractice);
    host = fixture.nativeElement;
    document.body.append(host);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const text = () => host.textContent?.replaceAll(/\s+/g, ' ') ?? '';
  const button = (label: string) => {
    const found = [...host.querySelectorAll<HTMLButtonElement>('dialog button')].find((one) =>
      one.textContent?.replaceAll(/\s+/g, ' ').trim().startsWith(label),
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
  const stop = () => {
    click('Desactivar Unidad');
    click('Continuar');
    write('[data-word]', 'CONFIRMAR');
    click('Confirmar');
  };
  const now = () => host.querySelector('li[aria-current="step"]')?.textContent ?? '';
  const callAndPark = () => {
    click('EJ-104');
    click('EJ-101');
    click('Llamar al conductor');
    wait(PARKING_STEP_MS * PARKING.length);
  };
  const upToUnlock = () => {
    callAndPark();
    stop();
    wait(SEND_MS + CONFIRM_MS);
    click('EJ-102');
    click('Solicitar posición');
    click('Confirmar');
    wait(SEND_MS + CONFIRM_MS);
    click('Se envió');
    click('EJ-101');
    click('Activar Unidad');
  };

  it('goes through the whole shift without a slip', () => {
    expect(now()).toContain('05:40');
    click('EJ-104');
    expect(now()).toContain('05:52');
    click('EJ-101');
    click('Desactivar Unidad');
    expect(text()).toContain("'EJ-101' se encuentra en movimiento a 62 km/h");
    click('Cancelar');
    expect(text()).toContain('Cancelar fue lo correcto');
    click('Llamar al conductor');
    expect(text()).toContain('Me estaciono en cuanto sea seguro');
    wait(PARKING_STEP_MS * PARKING.length);
    expect(now()).toContain('06:14');

    stop();
    expect(text()).toContain('Enviando');
    expect(button('Desactivar Unidad').disabled).toBe(true);
    wait(SEND_MS);
    expect(text()).toContain('En ruta');
    wait(CONFIRM_MS);
    expect(text()).toContain('Motor bloqueado');
    expect(now()).toContain('06:28');

    click('EJ-102');
    click('Solicitar posición');
    click('Confirmar');
    wait(SEND_MS + CONFIRM_MS);
    click('Se envió');
    click('EJ-101');
    click('Activar Unidad');
    write('[data-odometer]', '48,236');
    click('Continuar');
    wait(SEND_MS + CONFIRM_MS * 2);
    expect(text()).toContain('48,236 km');
    expect(text()).toContain('sin poner a nadie en riesgo');
    expect(text()).toContain('38 km/h');
  });

  it('accepts the call as the right decision, even without opening the warning', () => {
    callAndPark();
    expect(now()).toContain('06:14');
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

  it('shows the danger of stopping a moving unit, sends nothing and lets you go back', () => {
    click('EJ-104');
    click('EJ-101');
    stop();
    expect(text()).toContain('esto pudo causar un accidente');
    expect(text()).toContain('iba a 62 km/h');
    expect(text()).not.toContain('Historial de comandos');
    click('Volver al momento anterior');
    expect(text()).toContain('¿Qué harías ahora?');
    expect(now()).toContain('05:52');
  });

  it('explains each wrong answer about an order without confirmation', () => {
    callAndPark();
    stop();
    wait(SEND_MS + CONFIRM_MS);
    click('Activar Unidad');
    expect(text()).toContain('antes resuelve el momento de las 06:28');
    click('EJ-102');
    click('Solicitar posición');
    click('Confirmar');
    wait(SEND_MS + CONFIRM_MS);
    expect(text()).toContain('Sin confirmar');
    click('La orden falló');
    expect(text()).toContain('diría «Falló»');
    expect(now()).toContain('06:28');
    click('Se envió');
    expect(now()).toContain('06:41');
  });

  it('checks the odometer like Vigiliner, and against the photo', () => {
    upToUnlock();
    const input = write('[data-odometer]', '100');
    click('Continuar');
    expect(text()).toContain('No puede ser menor al último registrado (48,210 km)');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    write('[data-odometer]', '48263');
    click('Continuar');
    expect(text()).toContain('La foto del tablero marca otro número');
    write('[data-odometer]', '48236');
    click('Continuar');
    wait(SEND_MS + CONFIRM_MS);
    expect(text()).toContain('con 2 tropiezos');
    expect(odometerError('12.5', 0)).toBe('Debe ser un número entero de km');
  });

  it('lets the odometer be skipped, and says what is left to do', () => {
    upToUnlock();
    click('Omitir');
    wait(SEND_MS + CONFIRM_MS);
    expect(text()).toContain('quedó en «Pendientes de odómetro»');
    expect(text()).toContain('48,210 km');
  });

  it('cancels with Escape, and slows down whoever is called for speeding', () => {
    click('EJ-104');
    click('Activar alarma');
    expect(text()).toContain("¿Desea activar alarma para 'EJ-104'?");
    host
      .querySelector('[data-dialog]')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(host.querySelector('[data-dialog]')).toBeNull();
    click('Llamar al conductor');
    expect(text()).toContain('68 km/h');
  });

  it('confirms the alarm, and warns that it can release a locked engine', () => {
    click('EJ-104');
    click('Activar alarma');
    click('Confirmar');
    wait(SEND_MS + CONFIRM_MS);
    expect(text()).toContain('Activar alarma: el GPS de la EJ-104 lo confirmó');
    callAndPark();
    stop();
    wait(SEND_MS + CONFIRM_MS * 2);
    click('Activar alarma');
    click('Confirmar');
    wait(SEND_MS + CONFIRM_MS);
    expect(text()).toContain('la alarma también desbloquea el motor');
    expect(text()).toContain('Motor bloqueado');
  });

  it('pauses the city, goes back to the fleet and starts again', () => {
    const label = button('Animar').textContent;
    click('Animar');
    expect(button('Pausar').textContent).not.toBe(label);
    click('EJ-104');
    click('Ver toda la flota');
    expect(text()).toContain('Elige una unidad');
    click('Empezar de nuevo');
    expect(now()).toContain('05:40');
  });
});

import { TestBed } from '@angular/core/testing';
import { CapabilityMatrix, parseCapability } from './capability-matrix';

describe('parseCapability', () => {
  it('reads plain-word matrix cells', () => {
    expect(parseCapability('Sí')).toEqual({ level: 'yes', note: '' });
    expect(parseCapability('Sí (requisición aprobada)')).toEqual({
      level: 'yes',
      note: 'requisición aprobada',
    });
    // Regression (2026-12-07): the note kept the comma (", solo lectura").
    expect(parseCapability('Sí, solo lectura')).toEqual({ level: 'yes', note: 'solo lectura' });
    expect(parseCapability('—')).toEqual({ level: 'no', note: '' });
    expect(parseCapability('No (la propia)')).toEqual({ level: 'no', note: 'No (la propia)' });
    expect(parseCapability('Todos')).toEqual({ level: 'yes', note: 'Todos' });
    expect(parseCapability('Solo el propio')).toEqual({ level: 'partial', note: 'Solo el propio' });
  });

  it('does not read "Si no…" (without accent) as a yes', () => {
    expect(parseCapability('Si no la solicitó').level).toBe('partial');
  });

  function render(mine?: number) {
    const fixture = TestBed.createComponent(CapabilityMatrix);
    fixture.componentRef.setInput('overview', {
      roleColumns: ['Empleado', 'Jefe', 'RH'],
      rows: [
        { capability: 'Pedir', values: ['Sí', 'Sí, solo lectura', '—'] },
        { capability: 'Aprobar', values: ['No', 'Solo su equipo', 'Todos'] },
      ],
    });
    if (mine !== undefined) {
      fixture.componentRef.setInput('mine', mine);
    }
    fixture.detectChanges();
    return { fixture, host: fixture.nativeElement as HTMLElement };
  }

  const phoneList = (host: HTMLElement) => host.querySelector('.sm\\:hidden ul')!;

  it('says every level in words for screen readers', () => {
    const { host } = render();
    const cells = [...host.querySelectorAll('td')].map((cell) =>
      cell.querySelector('.sr-only')?.textContent?.trim(),
    );
    expect(cells).toEqual(['Sí', 'Sí', 'No', 'No', 'Con condiciones:', 'Sí']);
    expect(host.querySelectorAll('td')[4].textContent).toContain('Solo su equipo');
  });

  it('shows one role at a time on phones', () => {
    const { fixture, host } = render();
    expect(phoneList(host).getAttribute('aria-label')).toBe('Qué puede hacer: Empleado');
    host.querySelectorAll<HTMLElement>('[role="group"] button')[1].click();
    fixture.detectChanges();
    expect(phoneList(host).getAttribute('aria-label')).toBe('Qué puede hacer: Jefe');
    expect(phoneList(host).textContent).toContain('solo lectura');
    expect(phoneList(host).textContent).toContain('Con condiciones:');
  });

  it('starts with the role of the reader and marks its column', () => {
    const { host } = render(2);
    expect(phoneList(host).getAttribute('aria-label')).toBe('Qué puede hacer: RH');
    const headers = [...host.querySelectorAll('thead th')];
    expect(headers.filter((header) => header.textContent?.includes('Tú'))).toEqual([headers[3]]);
  });

  it('lights up the column under the pointer', () => {
    const { fixture, host } = render();
    const column = () => host.querySelectorAll('thead th')[2].classList;
    expect(column()).not.toContain('text-accent');
    host.querySelectorAll('td')[1].dispatchEvent(new Event('mouseenter'));
    fixture.detectChanges();
    expect(column()).toContain('text-accent');
    host.querySelector('table')!.dispatchEvent(new Event('mouseleave'));
    fixture.detectChanges();
    expect(column()).not.toContain('text-accent');
  });
});

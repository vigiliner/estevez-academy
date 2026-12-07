import { parseCapability } from './capability-matrix';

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
});

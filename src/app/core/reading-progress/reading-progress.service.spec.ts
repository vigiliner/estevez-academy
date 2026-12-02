import { TestBed } from '@angular/core/testing';
import { ReadingProgressService } from './reading-progress.service';

describe('ReadingProgressService', () => {
  const key = ReadingProgressService.sectionKey(['/productos', 'vigiliner'], 'func-mapa');

  beforeEach(() => localStorage.clear());

  it('remembers read sections across visits', () => {
    TestBed.inject(ReadingProgressService).markRead(key);

    TestBed.resetTestingModule();
    expect(TestBed.inject(ReadingProgressService).read().has(key)).toBe(true);
  });

  it('forgets only the sections it is asked to reset', () => {
    const service = TestBed.inject(ReadingProgressService);
    const other = ReadingProgressService.sectionKey(['/productos', 'odoo-empleados'], 'rol-rrhh');
    service.markRead(key);
    service.markRead(other);

    service.reset([key]);

    expect([...service.read()]).toEqual([other]);
  });

  it('starts empty when the stored value is corrupt', () => {
    localStorage.setItem('estevez-academy-read-sections', '{not json');
    expect(TestBed.inject(ReadingProgressService).read().size).toBe(0);
  });
});

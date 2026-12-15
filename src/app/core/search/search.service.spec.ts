import { TestBed } from '@angular/core/testing';
import { SearchService } from './search.service';

describe('SearchService', () => {
  let search: SearchService;

  beforeEach(() => {
    search = TestBed.inject(SearchService);
  });

  // Regression (2026-12-03): only the first 140 characters of each section were searchable,
  // so most of a manual could not be found.
  it.each(['Paternidad', 'Folio IMSS', 'días adelantados', 'Recalcular periodos'])(
    'finds "%s", written deep inside Tiempo personal',
    (term) => {
      const results = search.search(term);
      expect(results.some((r) => r.productSlug === 'odoo-tiempo-personal')).toBe(true);
    },
  );

  it('ignores accents and case', () => {
    expect(search.search('folio imss').length).toBe(search.search('Folio IMSS').length);
    expect(search.search('dias adelantados').length).toBeGreaterThan(0);
  });

  it('shows the passage that matched, not only the opening lines', () => {
    const [first] = search.search('Recalcular periodos');
    expect(first.snippet.toLowerCase()).toContain('recalcular periodos');
  });

  // Found in the Etapa 5 check (2026-12-07): the singular missed "Guardias sabatinas".
  it('finds every word of the query even when the exact phrase is not there', () => {
    const results = search.search('guardia sabatina');
    expect(results.some((r) => r.productSlug === 'odoo-asistencia')).toBe(true);
    expect(search.search('sabatinas guardias').length).toBeGreaterThan(0);
  });

  // Regression (2026-12-15): the query was split on the letter "s" instead of on spaces.
  it('splits the query on spaces, whatever letters the words have', () => {
    const results = search.search('manejo prueba');
    expect(results.some((r) => r.productSlug === 'odoo-reclutamiento')).toBe(true);
    expect(search.search('manejo   prueba').length).toBe(results.length);
  });

  it('ranks the exact phrase above results that only have the separate words', () => {
    const results = search.search('prueba de manejo');
    expect(results[0].title.toLowerCase() + results[0].snippet.toLowerCase()).toContain(
      'prueba de manejo',
    );
  });
});

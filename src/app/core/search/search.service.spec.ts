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
});

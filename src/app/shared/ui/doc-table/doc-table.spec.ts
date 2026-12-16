import { TestBed } from '@angular/core/testing';
import type { DocTable, DocTableTone } from '../../models/product.model';
import { DocTableView } from './doc-table';

function render(table: DocTable): HTMLElement {
  const fixture = TestBed.createComponent(DocTableView);
  fixture.componentRef.setInput('table', table);
  fixture.detectChanges();
  return fixture.nativeElement;
}

describe('DocTableView', () => {
  const table: DocTable = {
    title: 'Estados de una solicitud',
    columns: ['Estado', 'Qué significa'],
    rows: [
      { cells: ['Aprobada', 'Ya puedes ausentarte.'], tone: 'success' },
      { cells: ['Otra', 'Sin color.'] },
    ],
  };

  it('names the table and its columns', () => {
    const host = render(table);
    expect(host.querySelector('caption')?.textContent?.trim()).toBe(table.title);
    expect(host.querySelector('[role="region"]')?.getAttribute('aria-label')).toBe(table.title);
    const columns = [...host.querySelectorAll('thead th')].map((cell) => cell.textContent?.trim());
    expect(columns).toEqual(table.columns);
  });

  it('uses the first cell as row header and labels the others for the phone layout', () => {
    const [row] = render(table).querySelectorAll('tbody tr');
    expect(row.querySelector('th[scope="row"]')?.textContent?.trim()).toBe('Aprobada');
    const cell = row.querySelector('td');
    expect(cell?.textContent).toBe('Ya puedes ausentarte.');
    expect(cell?.dataset['label']).toBe('Qué significa');
  });

  it('shows a status chip only in rows with a tone', () => {
    const [withTone, plain] = render(table).querySelectorAll('tbody th');
    expect(withTone.querySelector('.rounded-full')).not.toBeNull();
    expect(plain.querySelector('.rounded-full')).toBeNull();
  });

  it.each<[DocTableTone, string]>([
    ['info', 'bg-sky-500'],
    ['warning', 'bg-amber-500'],
    ['success', 'bg-green-500'],
    ['danger', 'bg-rose-500'],
    ['neutral', 'bg-gray-400'],
  ])('paints the "%s" tone with its own colour', (tone, dotClass) => {
    const host = render({ title: 'T', columns: ['E'], rows: [{ cells: ['Estado'], tone }] });
    expect(host.querySelector('tbody [aria-hidden="true"]')?.classList).toContain(dotClass);
  });
});

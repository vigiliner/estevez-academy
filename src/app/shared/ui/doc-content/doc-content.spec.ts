import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchService } from '../../../core/search/search.service';
import { DocContent } from './doc-content';

describe('DocContent', () => {
  let fixture: ComponentFixture<DocContent>;
  let host: HTMLElement;

  function render(inputs: Record<string, unknown>): void {
    fixture = TestBed.createComponent(DocContent);
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    host = fixture.nativeElement;
    fixture.detectChanges();
  }

  const notes = () => [...host.querySelectorAll('[role="note"]')];

  it('renders nothing when every block is missing', () => {
    render({});
    expect(host.textContent?.trim()).toBe('');
  });

  it('renders the summary, the explanation and its list in reading order', () => {
    render({ summary: 'En corto.', paragraphs: ['Primero.', 'Segundo.'], items: ['Uno', 'Dos'] });
    const texts = [...host.querySelectorAll('p, li')].map((item) => item.textContent?.trim());
    expect(texts).toEqual(['En corto.', 'Primero.', 'Segundo.', 'Uno', 'Dos']);
  });

  it('lists the form fields and says which ones are required', () => {
    render({
      fields: [
        { name: 'Motivo', what: 'Por qué lo pides.', required: true },
        { name: 'Notas', what: 'Algo más.' },
      ],
      fieldsLabel: 'Pedir un permiso',
    });
    const rows = [...host.querySelectorAll('tbody tr')].map((row) =>
      [...row.children].map((cell) => cell.textContent?.trim()),
    );
    expect(rows).toEqual([
      ['Motivo', 'Por qué lo pides.', 'Sí'],
      ['Notas', 'Algo más.', 'Opcional'],
    ]);
    const region = () => host.querySelector('[role="region"]')?.getAttribute('aria-label');
    expect(region()).toBe('Campos del formulario: Pedir un permiso');
    fixture.componentRef.setInput('fieldsLabel', undefined);
    fixture.detectChanges();
    expect(region()).toBe('Campos del formulario');
  });

  it('labels each kind of box in plain words', () => {
    render({
      callouts: [
        { kind: 'tip', text: 'Hazlo antes.' },
        { kind: 'warning', text: 'No se puede deshacer.' },
        { kind: 'example', text: 'Ana pide un día.' },
      ],
      rules: ['Regla única.'],
    });
    expect(notes().map((note) => note.getAttribute('aria-label'))).toEqual([
      'Consejo',
      'Ojo',
      'Por ejemplo',
      'Reglas de negocio',
    ]);
    expect(notes()[1].textContent).toContain('No se puede deshacer.');
    expect(host.querySelector('li')).toBeNull();
  });

  it('lists the business rules when there are several', () => {
    render({ rules: ['Primera regla.', 'Segunda regla.'] });
    expect([...notes()[0].querySelectorAll('li')].map((item) => item.textContent)).toEqual([
      'Primera regla.',
      'Segunda regla.',
    ]);
  });

  it('renders the reference tables', () => {
    render({ tables: [{ title: 'Estados', columns: ['Estado'], rows: [{ cells: ['Nuevo'] }] }] });
    expect(host.querySelector('app-doc-table caption')?.textContent?.trim()).toBe('Estados');
  });

  it('explains a glossary word only the first time it appears', () => {
    render({ summary: 'Crea la vacante.', paragraphs: ['Publica la vacante.'] });
    const [summary, paragraph] = host.querySelectorAll(':scope > p');
    expect(summary.children.length).toBeGreaterThan(0);
    expect(paragraph.children).toHaveLength(0);
  });

  it('highlights the searched word', () => {
    render({ paragraphs: ['Pide un permiso.'] });
    expect(host.querySelector('mark')).toBeNull();
    TestBed.inject(SearchService).setActiveTerm('permiso');
    fixture.detectChanges();
    expect(host.querySelector('mark')?.textContent).toBe('permiso');
  });
});

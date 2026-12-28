import { TestBed } from '@angular/core/testing';
import { DomSanitizer } from '@angular/platform-browser';
import { RichTextPipe, splitLead } from './rich-text.pipe';

describe('RichTextPipe', () => {
  const render = (value: string, term = '', lead = false) => {
    const pipe = TestBed.runInInjectionContext(() => new RichTextPipe());
    const sanitizer = TestBed.inject(DomSanitizer);
    const safe = pipe.transform(value, term, { lead });
    // SafeHtml keeps the raw string; read it back the same way Angular would.
    return sanitizer.sanitize(1, safe) ?? '';
  };

  it('explains a glossary word only the first time it appears', () => {
    const html = render('La requisición se aprueba; luego la requisición abre la vacante.');
    expect(html.match(/class="glossary-term"/g)?.length).toBe(2); // requisición + vacante
    expect(html).toContain('La solicitud formal');
  });

  it('does not mark a glossary word inside a longer word', () => {
    expect(render('Las vacantes y los vacantesxyz')).toContain('vacantesxyz');
    expect(render('vacantesxyz')).not.toContain('glossary-term');
  });

  it('escapes HTML in the content', () => {
    expect(render('<b>hola</b>')).toContain('&lt;b&gt;hola&lt;/b&gt;');
  });

  it('keeps the search highlight', () => {
    expect(render('Prueba de manejo', 'manejo')).toContain('<mark');
  });

  it('turns **words** into bold without showing the asterisks', () => {
    const html = render('Presiona **Cancelar Contrato** y después **Nuevo**.');
    expect(html).not.toContain('**');
    expect(html.match(/<strong/g)?.length).toBe(2);
    expect(html).toContain('>Cancelar Contrato</strong>');
  });

  it('keeps glossary definitions inside bold text', () => {
    const html = render('Los **archivos del expediente** solo los ve RH.');
    expect(html).not.toContain('**');
    expect(html).toContain('glossary-term');
  });

  it('puts a list item\'s "term:" lead in bold', () => {
    expect(render('hr.job: puesto publicable', '', true)).toContain('<strong');
    expect(splitLead('Sin dos puntos aquí')).toBeNull();
  });
});

describe('renderRichText with a shared memory', () => {
  it('explains each glossary word once across all the texts of a section', async () => {
    const { renderRichText } = await import('./rich-text.pipe');
    const seen = new Set<never>();
    const first = renderRichText('Revisa la vacante.', '', { seen });
    const second = renderRichText('La vacante se publica.', '', { seen });
    expect(first).toContain('glossary-term');
    expect(second).not.toContain('glossary-term');
  });

  it('explains a word with the meaning it has in each product', async () => {
    const { renderRichText } = await import('./rich-text.pipe');
    const text = 'Crea la requisición.';
    expect(renderRichText(text, '', { family: 'odoo-erp' })).toContain('contraten a alguien');
    const workshop = renderRichText(text, '', { family: 'vigiliner' });
    expect(workshop).toContain('El pedido de compra');
    expect(workshop).not.toContain('contraten');
  });
});

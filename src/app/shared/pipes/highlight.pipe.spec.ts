import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HighlightPipe } from './highlight.pipe';
import { RichTextPipe } from './rich-text.pipe';

@Component({
  imports: [HighlightPipe, RichTextPipe],
  template: `
    <p id="plain" [innerHTML]="text() | highlight: term()"></p>
    <p id="rich" [innerHTML]="text() | richText: term()"></p>
  `,
})
class Host {
  readonly text = signal<string | null>('');
  readonly term = signal('');
}

/** What the reader gets: the DOM once Angular has bound the HTML, not the raw string. */
describe('highlighted text in the page', () => {
  async function show(text: string | null, term = '') {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.text.set(text);
    fixture.componentInstance.term.set(term);
    await fixture.whenStable();
    return {
      plain: fixture.nativeElement.querySelector('#plain') as HTMLElement,
      rich: fixture.nativeElement.querySelector('#rich') as HTMLElement,
    };
  }

  it('marks every match with its styles, whatever the case', async () => {
    const { plain } = await show('Permiso y permiso', 'permiso');
    const marks = plain.querySelectorAll('mark');
    expect(marks).toHaveLength(2);
    expect(marks[0].className).toContain('dark:bg-amber-700/60');
  });

  it('shows special characters as text, never as tags', async () => {
    const text = `<img src=x onerror="alert('1')"> & Días "ñ" 🚚`;
    const { plain, rich } = await show(text);
    expect(plain.textContent).toBe(text);
    expect(plain.children).toHaveLength(0);
    expect(rich.textContent).toBe(text);
    expect(rich.querySelector('img')).toBeNull();
  });

  it('keeps the glossary definitions reachable with the keyboard', async () => {
    const { rich } = await show('Se abre la vacante.');
    const term = rich.querySelector('.glossary-term');
    expect(term?.getAttribute('tabindex')).toBe('0');
    expect(term?.querySelector('.glossary-tip')?.getAttribute('role')).toBe('tooltip');
  });

  it('shows nothing for an empty value', async () => {
    const { plain } = await show(null, 'permiso');
    expect(plain.textContent).toBe('');
  });
});

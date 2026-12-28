import { TestBed } from '@angular/core/testing';
import { DOC_PAGE_CONTAINER } from '../doc-layout/doc-layout';
import { PageHero } from './page-hero';

describe('PageHero', () => {
  it('lines up with the documentation body, or with the wider pages', () => {
    const fixture = TestBed.createComponent(PageHero);
    fixture.detectChanges();
    const content: HTMLElement = fixture.nativeElement.querySelector('app-hero-facets + div');
    for (const name of DOC_PAGE_CONTAINER.split(' ')) {
      expect(content.classList).toContain(name);
    }
    fixture.componentRef.setInput('wide', true);
    fixture.detectChanges();
    expect(content.classList).toContain('max-w-6xl');
  });
});

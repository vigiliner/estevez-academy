import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SidebarService } from '../../../core/layout/sidebar/sidebar.service';
import { ProductNotFound } from './product-not-found';

describe('ProductNotFound', () => {
  it('explains the problem and offers a way out to every product', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ProductNotFound);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelector('h1')?.textContent).toBe('No encontramos ese producto');
    expect(host.querySelector('a')?.getAttribute('href')).toBe('/productos');
    const sidebar = TestBed.inject(SidebarService);
    expect(sidebar.title()).toBe('Productos');
    expect(sidebar.items().length).toBeGreaterThan(0);
  });
});

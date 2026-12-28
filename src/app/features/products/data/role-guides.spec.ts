import { TestBed } from '@angular/core/testing';
import type { ManualGuide, ManualRole } from '../../../shared/models/product.model';
import { ProductsService } from './products.service';
import { isGuideFor } from './role-guides';

const role = (name: string): ManualRole => ({ id: name, name, summary: '', steps: [] });
const guide = (forRole: string): ManualGuide => ({
  id: 'g',
  title: '',
  role: forRole,
  summary: '',
  steps: [],
});
const ROLES = ['Empleado', 'Jefe (aprobador)', 'Recursos Humanos: contratos'].map(role);

describe('isGuideFor', () => {
  it.each([
    ['Todos los roles', [true, true, true]],
    ['Empleado', [true, false, false]],
    ['Jefe / Recursos Humanos', [false, true, true]],
    ['Empleado y Jefe', [true, true, false]],
    // Nobody in this manual is called that: everyone sees it.
    ['Contador', [true, true, true]],
  ])('«%s» → %j', (name, expected) => {
    expect(ROLES.map((item) => isGuideFor(guide(name), item, ROLES))).toEqual(expected);
  });

  it('names a role of its manual, or all of them, in every published guide', () => {
    const nobody = role('Nadie');
    for (const product of TestBed.inject(ProductsService).allProducts()) {
      for (const item of product.manualGuides ?? []) {
        const forAll = item.role === 'Todos los roles';
        expect(isGuideFor(item, nobody, product.userManual), item.title).toBe(forAll);
      }
    }
  });
});

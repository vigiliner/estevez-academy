import { TestBed } from '@angular/core/testing';
import { MyRoleService } from './my-role.service';
import { ProductsService } from './products.service';

describe('MyRoleService', () => {
  let roles: MyRoleService;
  let products: ProductsService;

  beforeEach(() => {
    localStorage.clear();
    roles = TestBed.inject(MyRoleService);
    products = TestBed.inject(ProductsService);
  });

  const product = (slug: string) => {
    const found = products.findBySlug(slug);
    if (!found) {
      throw new Error(`No product ${slug}`);
    }
    return found;
  };

  it('has no role until the reader picks one', () => {
    expect(roles.roleOf(product('odoo-tiempo-personal'))).toBeUndefined();
  });

  it('remembers the pick and carries it to other modules with a role of the same name', () => {
    const tiempo = product('odoo-tiempo-personal');
    const empleado = tiempo.userManual.find((role) => role.name === 'Empleado');
    roles.choose(tiempo, empleado ?? null);

    expect(roles.roleOf(tiempo)?.name).toBe('Empleado');
    expect(roles.roleOf(product('odoo-asistencia'))?.name).toBe('Empleado');
    // Reclutamiento has no "Empleado" role: nothing is marked there.
    expect(roles.roleOf(product('odoo-reclutamiento'))).toBeUndefined();
  });

  it('clearing a module keeps it clear even when another module has the same role', () => {
    const tiempo = product('odoo-tiempo-personal');
    const asistencia = product('odoo-asistencia');
    roles.choose(tiempo, tiempo.userManual.find((role) => role.name === 'Empleado') ?? null);
    roles.choose(asistencia, null);

    expect(roles.roleOf(asistencia)).toBeUndefined();
    expect(roles.roleOf(tiempo)?.name).toBe('Empleado');
  });

  it('remembers the pick on the next visit, and starts clean if it was saved broken', () => {
    const tiempo = product('odoo-tiempo-personal');
    roles.choose(tiempo, tiempo.userManual[0]);
    TestBed.resetTestingModule();
    expect(TestBed.inject(MyRoleService).roleOf(tiempo)).toBe(tiempo.userManual[0]);

    for (const broken of ['{roto', '{"byProduct":1,"lastName":2}']) {
      localStorage.setItem('estevez-academy-my-role', broken);
      TestBed.resetTestingModule();
      expect(TestBed.inject(MyRoleService).roleOf(tiempo)).toBeUndefined();
    }
  });

  it('keeps the pick for this visit when the browser does not let it save', () => {
    const tiempo = product('odoo-tiempo-personal');
    const save = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('lleno');
    });
    roles.choose(tiempo, tiempo.userManual[0]);
    expect(roles.roleOf(tiempo)).toBe(tiempo.userManual[0]);
    save.mockRestore();
  });
});

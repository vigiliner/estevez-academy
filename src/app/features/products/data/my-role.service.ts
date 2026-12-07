import { Injectable, signal } from '@angular/core';
import type { ManualRole, Product } from '../../../shared/models/product.model';
import { normalizeText } from '../../../shared/utils/normalize-text';

const STORAGE_KEY = 'estevez-academy-my-role';

interface StoredRoles {
  /** Chosen role id per product slug. */
  readonly byProduct: Readonly<Record<string, string>>;
  /** Name of the last role chosen anywhere ("Empleado"): preselects the same role elsewhere. */
  readonly lastName: string | null;
}

/**
 * "¿Cuál es tu rol?": the role the reader picked in each manual, kept in this browser, so the
 * manual can mark their part ("Tu rol"). A pick in one module carries over to the others that have
 * a role with the same name (an "Empleado" is an "Empleado" in every module of the journey).
 */
@Injectable({ providedIn: 'root' })
export class MyRoleService {
  private readonly stored = signal<StoredRoles>(this.load());

  /** The reader's role in this product: their own pick, or the same-named role picked elsewhere. */
  roleOf(product: Product): ManualRole | undefined {
    const { byProduct, lastName } = this.stored();
    const picked = byProduct[product.slug];
    if (picked !== undefined) {
      return product.userManual.find((role) => role.id === picked);
    }
    if (!lastName) {
      return undefined;
    }
    const name = normalizeText(lastName);
    return product.userManual.find((role) => normalizeText(role.name) === name);
  }

  /** Picks a role in a product, or clears it with `null` ("Ver todos"). */
  choose(product: Product, role: ManualRole | null): void {
    this.stored.update(({ byProduct, lastName }) => ({
      // '' means "chosen: none", so the same-named role from elsewhere is not suggested again.
      byProduct: { ...byProduct, [product.slug]: role?.id ?? '' },
      lastName: role ? role.name : lastName,
    }));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.stored()));
    } catch {
      // Private mode or full storage: the pick still works for this visit.
    }
  }

  private load(): StoredRoles {
    try {
      const parsed = JSON.parse(
        localStorage.getItem(STORAGE_KEY) ?? 'null',
      ) as Partial<StoredRoles> | null;
      return {
        byProduct:
          parsed?.byProduct && typeof parsed.byProduct === 'object' ? parsed.byProduct : {},
        lastName: typeof parsed?.lastName === 'string' ? parsed.lastName : null,
      };
    } catch {
      return { byProduct: {}, lastName: null };
    }
  }
}

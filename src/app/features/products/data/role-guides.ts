import type { ManualGuide, ManualRole } from '../../../shared/models/product.model';
import { normalizeText } from '../../../shared/utils/normalize-text';

const ALL_ROLES = 'todos los roles';

/** "Jefe / Recursos Humanos", "Monitorista y Admin de empresa" → each role on its own. */
function rolesNamedIn(guide: ManualGuide): string[] {
  return normalizeText(guide.role)
    .split(/ y | \/ |, /)
    .map((name) => name.trim());
}

/** The role is called `name`, or starts with it: "recursos humanos" → "recursos humanos: contratos". */
function names(role: ManualRole, name: string): boolean {
  const full = normalizeText(role.name);
  return full.startsWith(name) && ['', ' ', ':'].includes(full.charAt(name.length));
}

/**
 * Whether a guide is for this role. Guides use the short name ("Recursos Humanos") of a role that
 * may be longer ("Recursos Humanos: contratos"). A guide whose role is not in the manual is for
 * everyone: better to show one too many than to hide the one the reader needs.
 */
export function isGuideFor(
  guide: ManualGuide,
  role: ManualRole,
  roles: readonly ManualRole[],
): boolean {
  const wanted = rolesNamedIn(guide);
  return (
    wanted.includes(ALL_ROLES) ||
    wanted.some((name) => names(role, name)) ||
    !wanted.some((name) => roles.some((other) => names(other, name)))
  );
}

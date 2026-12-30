import { VaultFormula } from '../types';
import { CHEMISTRY_VAULT_FORMULAS } from './formulaVaultChemistry';
import { MATH_VAULT_FORMULAS } from './formulaVaultMath';
import { PHYSICS_VAULT_FORMULAS } from './formulaVaultPhysics';

export const ALL_VAULT_FORMULAS: VaultFormula[] = [
  ...PHYSICS_VAULT_FORMULAS,
  ...CHEMISTRY_VAULT_FORMULAS,
  ...MATH_VAULT_FORMULAS,
];

export {
  CHEMISTRY_VAULT_FORMULAS,
  MATH_VAULT_FORMULAS,
  PHYSICS_VAULT_FORMULAS,
};

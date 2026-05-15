import { CombatUnit } from '../types';

export type UnitName = 'Warden' | 'Ashstalker' | 'Ruinmage' | 'Oathbound' | 'Phantom';
export type UnitClass = 'Tank' | 'Ranged' | 'Mage' | 'Support' | 'Stealth';

export interface UnitDefinition {
  name: UnitName;
  class: UnitClass;
  description: string;
  role: string;
  baseHealth: number;
  baseAttackPower: number;
  maxHealth: number;
  specialty: string;
  icon: string;
}

export const UNIT_DEFINITIONS: Record<UnitName, UnitDefinition> = {
  Warden: {
    name: 'Warden',
    class: 'Tank',
    description: 'An iron-willed guardian who stands between allies and oblivion.',
    role: 'High HP, low damage, taunts enemies away from allies.',
    baseHealth: 120,
    maxHealth: 120,
    baseAttackPower: 8,
    specialty: 'Taunt & Shield absorption',
    icon: '🛡️',
  },
  Ashstalker: {
    name: 'Ashstalker',
    class: 'Ranged',
    description: 'A phantom archer who haunts the battlefield from the shadows.',
    role: 'High damage, low HP, long-range precision strikes.',
    baseHealth: 70,
    maxHealth: 70,
    baseAttackPower: 20,
    specialty: 'Double strike & burst damage',
    icon: '🏹',
  },
  Ruinmage: {
    name: 'Ruinmage',
    class: 'Mage',
    description: 'A scholar of shattered spells who channels ruin into raw power.',
    role: 'AoE spells, burn effects, burns mana fast.',
    baseHealth: 80,
    maxHealth: 80,
    baseAttackPower: 25,
    specialty: 'AoE & Burn damage over time',
    icon: '🔮',
  },
  Oathbound: {
    name: 'Oathbound',
    class: 'Support',
    description: 'A sworn healer bound by an ancient oath to sustain the squad.',
    role: 'Heals allies, rare and immensely valuable.',
    baseHealth: 90,
    maxHealth: 90,
    baseAttackPower: 5,
    specialty: 'Squad healing & mana restore',
    icon: '✨',
  },
  Phantom: {
    name: 'Phantom',
    class: 'Stealth',
    description: 'A wraith-touched killer who strikes from the veil itself.',
    role: 'Fast, crits, can go invisible to dodge enemy attacks.',
    baseHealth: 75,
    maxHealth: 75,
    baseAttackPower: 18,
    specialty: 'Critical strikes & invisibility',
    icon: '👤',
  },
};

export const ALL_UNIT_NAMES = Object.keys(UNIT_DEFINITIONS) as UnitName[];

export const getCommanderTitle = (bestFloor: number): string => {
  if (bestFloor >= 10) return 'The Veilborn Sovereign';
  if (bestFloor >= 8) return 'Hollow Breaker';
  if (bestFloor >= 6) return 'Rift Delver';
  if (bestFloor >= 4) return 'Fog Walker';
  if (bestFloor >= 2) return 'Ashborn Scout';
  return 'Veil Initiate';
};

export const createCombatUnit = (def: UnitDefinition, unitId: string): CombatUnit => ({
  unitId,
  name: def.name,
  class: def.class,
  health: def.baseHealth,
  maxHealth: def.maxHealth,
  attackPower: def.baseAttackPower,
  status: 'alive',
  statusEffects: [],
});

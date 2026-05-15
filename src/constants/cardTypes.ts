import { CombatCard } from '../types';

export interface CardDefinition {
  name: string;
  type: 'attack' | 'defense' | 'support' | 'curse';
  manaCost: number;
  effect: string;
  targetType: 'single_enemy' | 'all_enemies' | 'single_unit' | 'all_units';
  description: string;
  icon: string;
  damage?: number;
  healing?: number;
  duration?: number; // ms for time-based effects
}

export const STARTER_CARDS: CardDefinition[] = [
  {
    name: 'Strike',
    type: 'attack',
    manaCost: 1,
    targetType: 'single_enemy',
    effect: 'deal_damage',
    description: 'A precise strike against a single foe.',
    icon: '⚔️',
    damage: 15,
  },
  {
    name: 'Ward',
    type: 'defense',
    manaCost: 2,
    targetType: 'single_unit',
    effect: 'shield',
    description: 'The Warden raises a barrier absorbing the next hit.',
    icon: '🛡️',
  },
  {
    name: 'Volt Bolt',
    type: 'attack',
    manaCost: 3,
    targetType: 'all_enemies',
    effect: 'deal_aoe_damage',
    description: 'The Ruinmage channels lightning to strike all enemies.',
    icon: '⚡',
    damage: 12,
  },
  {
    name: 'Mend',
    type: 'support',
    manaCost: 2,
    targetType: 'single_unit',
    effect: 'heal_unit',
    description: 'The Oathbound channels restorative energy to a weakened ally.',
    icon: '💚',
    healing: 25,
  },
];

export const ALL_CARDS: CardDefinition[] = [
  ...STARTER_CARDS,
  {
    name: 'Phase',
    type: 'support',
    manaCost: 2,
    targetType: 'single_unit',
    effect: 'invisibility',
    description: 'The Phantom vanishes; next attack deals critical damage.',
    icon: '👤',
    duration: 5000,
  },
  {
    name: 'Ruinfire',
    type: 'attack',
    manaCost: 4,
    targetType: 'single_enemy',
    effect: 'burn_dot',
    description: 'Engulfs a single enemy in veil-fire dealing damage over time.',
    icon: '🔥',
    damage: 8,
    duration: 5000,
  },
  {
    name: 'Veil Surge',
    type: 'support',
    manaCost: 5,
    targetType: 'all_units',
    effect: 'empower_all',
    description: 'A surge of veil energy empowers ALL Remnants for 10 seconds.',
    icon: '🌀',
    duration: 10000,
  },
  {
    name: 'Last Stand',
    type: 'curse',
    manaCost: 0,
    targetType: 'single_unit',
    effect: 'revive_once',
    description: 'A fallen Remnant rises for one final defiant strike.',
    icon: '💀',
    damage: 30,
  },
  {
    name: 'Ambush',
    type: 'attack',
    manaCost: 3,
    targetType: 'single_enemy',
    effect: 'double_strike',
    description: 'The Ashstalker attacks twice in rapid succession.',
    icon: '🏹',
    damage: 14,
  },
  {
    name: 'Elixir',
    type: 'support',
    manaCost: 2,
    targetType: 'all_units',
    effect: 'squad_heal',
    description: 'Consume a potion to restore HP to the entire squad.',
    icon: '🧪',
    healing: 20,
  },
];

export const getCardDefinition = (name: string): CardDefinition | undefined =>
  ALL_CARDS.find((c) => c.name === name);

export const toCombatCard = (def: CardDefinition, cardId: string): CombatCard => ({
  cardId,
  name: def.name,
  type: def.type,
  manaCost: def.manaCost,
  effect: def.effect,
  targetType: def.targetType,
});

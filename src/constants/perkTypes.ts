export type PerkRarity = 'common' | 'rare' | 'cursed';

export interface PerkDefinition {
  name: string;
  effect: string;
  description: string;
  rarity: PerkRarity;
  icon: string;
  gameEffect: {
    type: string;
    value: number;
  };
}

export const PERK_POOL: PerkDefinition[] = [
  // Common
  {
    name: 'Stone Skin',
    effect: 'all_units_hp_boost',
    description: 'All Remnants gain +20 max HP from the hardened veil stone.',
    rarity: 'common',
    icon: '🪨',
    gameEffect: { type: 'max_hp_bonus', value: 20 },
  },
  {
    name: 'Shard Sense',
    effect: 'shard_earn_boost',
    description: 'Earn +15% more Shards from cleared floors.',
    rarity: 'common',
    icon: '💎',
    gameEffect: { type: 'shard_multiplier', value: 1.15 },
  },
  {
    name: 'Mana Well',
    effect: 'mana_regen_boost',
    description: 'Mana regenerates 25% faster during combat.',
    rarity: 'common',
    icon: '🔵',
    gameEffect: { type: 'mana_regen_multiplier', value: 1.25 },
  },
  {
    name: 'Veil Sight',
    effect: 'veil_timer_extend',
    description: 'The Veil Timer grants +15 extra seconds per floor.',
    rarity: 'common',
    icon: '👁️',
    gameEffect: { type: 'veil_timer_bonus', value: 15 },
  },
  // Rare
  {
    name: 'Phantom Blood',
    effect: 'crit_chance_boost',
    description: 'All unit attacks have a 15% chance to deal critical damage.',
    rarity: 'rare',
    icon: '🩸',
    gameEffect: { type: 'crit_chance', value: 0.15 },
  },
  {
    name: 'Ancient Ward',
    effect: 'first_hit_shield',
    description: 'All Remnants begin each floor with a damage shield.',
    rarity: 'rare',
    icon: '🔯',
    gameEffect: { type: 'floor_start_shield', value: 1 },
  },
  {
    name: 'Runic Arsenal',
    effect: 'extra_card_slot',
    description: 'Your hand size increases by 1 card.',
    rarity: 'rare',
    icon: '🃏',
    gameEffect: { type: 'hand_size_bonus', value: 1 },
  },
  {
    name: 'Hollow Bane',
    effect: 'damage_vs_hollow',
    description: 'Remnant attacks deal 20% more damage to Hollow enemies.',
    rarity: 'rare',
    icon: '⚔️',
    gameEffect: { type: 'damage_multiplier_vs_hollow', value: 1.2 },
  },
  // Cursed
  {
    name: 'Blood Pact',
    effect: 'power_for_health',
    description: 'Attack power doubled but all units lose 30 max HP. Cursed.',
    rarity: 'cursed',
    icon: '💀',
    gameEffect: { type: 'power_pact', value: 2 },
  },
  {
    name: 'Veil Hunger',
    effect: 'mana_for_hp',
    description: 'Gain double mana but units lose 5 HP each time a card is played.',
    rarity: 'cursed',
    icon: '🌀',
    gameEffect: { type: 'mana_hunger', value: 2 },
  },
  {
    name: 'The Offering',
    effect: 'floor_skip',
    description: 'Skip the next floor entirely. Hollow Sovereign grows stronger.',
    rarity: 'cursed',
    icon: '🕯️',
    gameEffect: { type: 'floor_skip', value: 1 },
  },
];

export const getRandomPerks = (count: number = 3): PerkDefinition[] => {
  const shuffled = [...PERK_POOL].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
};

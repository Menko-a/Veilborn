import { EVENT_POOL, EventDefinition, EventChoice } from '../constants/eventTypes';
import { GameEvent } from '../types';

export const generateEventForFloor = (
  floorNumber: number,
  runId: string,
  userId: string
): Omit<GameEvent, 'eventId'> => {
  const shuffled = [...EVENT_POOL].sort(() => Math.random() - 0.5);
  // Avoid traps on floor 1 and merchants on the boss floor
  const filtered =
    floorNumber === 1
      ? shuffled.filter((e) => e.eventType !== 'trap')
      : floorNumber === 10
        ? shuffled.filter((e) => e.eventType !== 'merchant')
        : shuffled;

  const def: EventDefinition = filtered[0] ?? shuffled[0];

  return {
    runId,
    userId,
    floorNumber,
    eventType: def.eventType,
    title: def.title,
    description: def.description,
    choiceMade: '',
    immediateOutcome: '',
    hiddenOutcome: '',
    status: 'pending',
    resolvedAt: null,
  };
};

export interface EventOutcomeResult {
  immediateOutcome: string;
  hiddenOutcome: string;
  shardsChange: number;
  healAmount: number;
  damageAmount: number;
  newCard: boolean;
  newUnit: boolean;
  newPerk: boolean;
  cursedPerk: boolean;
  potionGained: number;
  veilTimerChange: number;
}

export const resolveEventChoice = (
  choice: EventChoice,
  currentShards: number
): EventOutcomeResult => {
  const result: EventOutcomeResult = {
    immediateOutcome: choice.visibleOutcome,
    hiddenOutcome: '',
    shardsChange: 0,
    healAmount: 0,
    damageAmount: 0,
    newCard: false,
    newUnit: false,
    newPerk: false,
    cursedPerk: false,
    potionGained: 0,
    veilTimerChange: 0,
  };

  const { effect } = choice;

  switch (effect.type) {
    case 'heal_all':
      result.healAmount = effect.value;
      break;
    case 'earn_shards':
      result.shardsChange = effect.value;
      break;
    case 'spend_shards':
      result.shardsChange = -effect.value;
      break;
    case 'damage_all':
      result.damageAmount = effect.value;
      break;
    case 'buy_card':
      if (currentShards >= effect.value) {
        result.shardsChange = -effect.value;
        result.newCard = true;
        result.immediateOutcome = 'A new card is added to your deck.';
      } else {
        result.immediateOutcome = 'Not enough Shards!';
      }
      break;
    case 'buy_potion':
      if (currentShards >= effect.value) {
        result.shardsChange = -effect.value;
        result.potionGained = 1;
      } else {
        result.immediateOutcome = 'Not enough Shards!';
      }
      break;
    case 'recruit_unit':
      result.newUnit = true;
      break;
    case 'perk_reward':
      if (currentShards >= effect.value) {
        result.shardsChange = -effect.value;
        result.newPerk = true;
      } else {
        result.immediateOutcome = 'Not enough Shards! The shrine ignores you.';
      }
      break;
    case 'rare_perk':
      result.newPerk = true;
      break;
    case 'reduce_veil_timer':
      result.veilTimerChange = -effect.value;
      break;
    case 'random_effect': {
      const roll = Math.random();
      if (roll < 0.4) {
        result.healAmount = 20;
        result.immediateOutcome = 'The Veil heals your squad.';
      } else if (roll < 0.7) {
        result.shardsChange = 40;
        result.immediateOutcome = 'Shards rain from the fog.';
      } else {
        result.damageAmount = 15;
        result.immediateOutcome = 'The Veil lashes out — all units take damage.';
      }
      break;
    }
    default:
      break;
  }

  // Hidden outcome roll
  const hiddenChance = choice.hiddenChance ?? 0;
  if (hiddenChance > 0 && Math.random() < hiddenChance) {
    result.hiddenOutcome = choice.hiddenOutcome;
    // Apply hidden effect
    if (effect.type === 'perk_reward') result.cursedPerk = true;
    if (effect.type === 'curse_squad') result.damageAmount += effect.value;
    if (effect.type === 'extra_enemy_next') result.hiddenOutcome = 'An extra enemy stalks the next floor.';
    if (effect.type === 'merchant_steal') result.shardsChange -= effect.value;
  }

  return result;
};

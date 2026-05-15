export type EventType = 'shrine' | 'survivor' | 'trap' | 'relic' | 'whisper' | 'merchant';

export interface EventChoice {
  label: 'A' | 'B' | 'C';
  text: string;
  visibleOutcome: string;
  hiddenOutcome: string;
  hiddenChance?: number; // 0-1, probability hidden outcome triggers
  effect: {
    type: string;
    value: number;
  };
}

export interface EventDefinition {
  eventType: EventType;
  title: string;
  description: string;
  icon: string;
  choices: EventChoice[];
}

export const EVENT_POOL: EventDefinition[] = [
  {
    eventType: 'shrine',
    title: 'The Hollow Shrine',
    icon: '🕯️',
    description:
      'You stumble upon a crumbling altar still pulsing with Veil energy. A voice whispers your name. Something is offered.',
    choices: [
      {
        label: 'A',
        text: 'Offer 20 Shards to the shrine.',
        visibleOutcome: 'You receive a random rare perk from the Veil.',
        hiddenOutcome: 'The perk may be cursed (15% chance).',
        hiddenChance: 0.15,
        effect: { type: 'perk_reward', value: 20 },
      },
      {
        label: 'B',
        text: 'Destroy the altar.',
        visibleOutcome: 'All Remnants are healed for 15 HP.',
        hiddenOutcome: 'Nothing additional.',
        hiddenChance: 0,
        effect: { type: 'heal_all', value: 15 },
      },
      {
        label: 'C',
        text: 'Leave it undisturbed.',
        visibleOutcome: 'You pass without incident.',
        hiddenOutcome: '30% chance an extra enemy is added to the next floor.',
        hiddenChance: 0.3,
        effect: { type: 'extra_enemy_next', value: 1 },
      },
    ],
  },
  {
    eventType: 'survivor',
    title: 'The Lost Wanderer',
    icon: '🧍',
    description:
      'A gaunt figure emerges from the fog, eyes hollow but still alive. They whisper of a shortcut — or perhaps a lie.',
    choices: [
      {
        label: 'A',
        text: 'Take them in as a Remnant.',
        visibleOutcome: 'A new unit joins your squad.',
        hiddenOutcome: '20% chance they are Hollow-touched and betray you on floor 5.',
        hiddenChance: 0.2,
        effect: { type: 'recruit_unit', value: 1 },
      },
      {
        label: 'B',
        text: 'Trade them your potion for information.',
        visibleOutcome: 'You lose 1 potion but gain 30 Shards.',
        hiddenOutcome: 'Nothing additional.',
        hiddenChance: 0,
        effect: { type: 'trade_potion_shards', value: 30 },
      },
      {
        label: 'C',
        text: 'Turn them away.',
        visibleOutcome: 'You continue alone.',
        hiddenOutcome: '25% chance they curse your squad (-10 HP each unit).',
        hiddenChance: 0.25,
        effect: { type: 'curse_squad', value: 10 },
      },
    ],
  },
  {
    eventType: 'trap',
    title: 'The Ambush Hollow',
    icon: '⚠️',
    description:
      'The corridor narrows. Too quiet. Then the clicking of hollow bones. The Hollow have set a trap.',
    choices: [
      {
        label: 'A',
        text: 'Fight through the ambush.',
        visibleOutcome: 'All units take 10 damage but the path opens.',
        hiddenOutcome: '40% chance an extra Wraith joins the next combat.',
        hiddenChance: 0.4,
        effect: { type: 'damage_all', value: 10 },
      },
      {
        label: 'B',
        text: 'Pay 30 Shards to bribe a safe passage.',
        visibleOutcome: 'You slip past unharmed.',
        hiddenOutcome: 'Nothing additional.',
        hiddenChance: 0,
        effect: { type: 'spend_shards', value: 30 },
      },
      {
        label: 'C',
        text: 'Retreat and find another way.',
        visibleOutcome: 'You avoid damage but lose Veil Timer time (-20s next floor).',
        hiddenOutcome: 'Nothing additional.',
        hiddenChance: 0,
        effect: { type: 'reduce_veil_timer', value: 20 },
      },
    ],
  },
  {
    eventType: 'relic',
    title: 'The Relic of Aethermoor',
    icon: '📿',
    description:
      'A relic from before the Veil fell. It radiates power — and something else. Something wrong.',
    choices: [
      {
        label: 'A',
        text: 'Claim the relic.',
        visibleOutcome: 'Gain a powerful rare perk.',
        hiddenOutcome: '25% chance the relic is cursed — reduces all unit max HP by 20.',
        hiddenChance: 0.25,
        effect: { type: 'rare_perk', value: 1 },
      },
      {
        label: 'B',
        text: 'Destroy the relic.',
        visibleOutcome: 'Gain 50 Shards from its essence.',
        hiddenOutcome: 'Nothing additional.',
        hiddenChance: 0,
        effect: { type: 'earn_shards', value: 50 },
      },
      {
        label: 'C',
        text: 'Leave it for another.',
        visibleOutcome: 'Nothing happens.',
        hiddenOutcome: '10% chance it follows — a curse perk is added automatically.',
        hiddenChance: 0.1,
        effect: { type: 'curse_perk', value: 1 },
      },
    ],
  },
  {
    eventType: 'whisper',
    title: 'The Veil Speaks',
    icon: '🌀',
    description:
      'The fog thickens and the silence becomes a voice. It says your name, then your greatest fear, then offers you a gift.',
    choices: [
      {
        label: 'A',
        text: 'Accept the gift.',
        visibleOutcome: 'Unknown. The Veil decides.',
        hiddenOutcome: 'Truly random — could be a powerful boon or devastating curse.',
        hiddenChance: 0.5,
        effect: { type: 'random_effect', value: 1 },
      },
      {
        label: 'B',
        text: 'Reject the gift.',
        visibleOutcome: 'The voice fades. No effect.',
        hiddenOutcome: '15% chance the Veil is angered — Veil Timer reduced by 30s.',
        hiddenChance: 0.15,
        effect: { type: 'reduce_veil_timer', value: 30 },
      },
      {
        label: 'C',
        text: 'Bargain with the Veil.',
        visibleOutcome: 'Lose 1 unit HP each floor. Gain double shards this run.',
        hiddenOutcome: 'Nothing additional.',
        hiddenChance: 0,
        effect: { type: 'veil_bargain', value: 2 },
      },
    ],
  },
  {
    eventType: 'merchant',
    title: 'The Fog Merchant',
    icon: '🪙',
    description:
      'A cloaked figure sits behind a makeshift stall. Their eyes glow gold. Everything has a price in the Rift.',
    choices: [
      {
        label: 'A',
        text: 'Buy a new ability card (40 Shards).',
        visibleOutcome: 'A random ability card is added to your deck.',
        hiddenOutcome: 'Nothing additional.',
        hiddenChance: 0,
        effect: { type: 'buy_card', value: 40 },
      },
      {
        label: 'B',
        text: 'Buy a potion (25 Shards).',
        visibleOutcome: 'You gain 1 healing potion.',
        hiddenOutcome: 'Nothing additional.',
        hiddenChance: 0,
        effect: { type: 'buy_potion', value: 25 },
      },
      {
        label: 'C',
        text: 'Pass by the merchant.',
        visibleOutcome: 'You keep your Shards.',
        hiddenOutcome: '20% chance the merchant steals 15 Shards.',
        hiddenChance: 0.2,
        effect: { type: 'merchant_steal', value: 15 },
      },
    ],
  },
];

export const getRandomEvent = (floorNumber: number): EventDefinition => {
  // Boss floor events are traps or whispers
  if (floorNumber === 10) {
    return EVENT_POOL.find((e) => e.eventType === 'shrine') ?? EVENT_POOL[0];
  }
  const shuffled = [...EVENT_POOL].sort(() => Math.random() - 0.5);
  return shuffled[0];
};

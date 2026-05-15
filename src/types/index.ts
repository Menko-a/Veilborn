import { Timestamp } from 'firebase/firestore';

export interface User {
  uid: string;
  username: string;
  email: string;
  avatarUrl: string;
  totalDescents: number;
  bestFloor: number;
  totalShardsEarned: number;
  unlockedPerks: string[];
  commanderTitle: string;
  createdAt: Timestamp;
}

export interface Run {
  runId: string;
  userId: string;
  status: 'active' | 'escaped' | 'failed';
  currentFloor: number;
  totalFloorsCleared: number;
  shardsEarned: number;
  hollowSlain: number;
  startedAt: Timestamp;
  endedAt: Timestamp | null;
}

export interface Floor {
  floorId: string;
  runId: string;
  userId: string;
  floorNumber: number;
  enemiesSpawned: number;
  enemiesSlain: number;
  veilTimerExpired: boolean;
  outcome: 'cleared' | 'failed';
  shardsRewarded: number;
  completedAt: Timestamp | null;
}

export interface Unit {
  unitId: string;
  runId: string;
  userId: string;
  name: 'Warden' | 'Ashstalker' | 'Ruinmage' | 'Oathbound' | 'Phantom';
  class: string;
  health: number;
  maxHealth: number;
  attackPower: number;
  status: 'alive' | 'fallen';
  portraitUrl: string;
  recruitedAt: Timestamp;
}

export interface Transaction {
  transactionId: string;
  userId: string;
  runId: string;
  type: 'unit_draft' | 'perk_select' | 'shard_earn' | 'shard_spend' | 'heal' | 'item_buy' | 'card_upgrade';
  amount: number;
  referenceId: string;
  status: 'pending' | 'completed' | 'cancelled';
  description: string;
  createdAt: Timestamp;
}

export interface Perk {
  perkId: string;
  runId: string;
  userId: string;
  name: string;
  effect: string;
  rarity: 'common' | 'rare' | 'cursed';
  source: 'fog_clearing' | 'floor_reward' | 'event';
  acquiredAt: Timestamp;
}

export interface Resource {
  userId: string;
  runId: string;
  shards: number;
  mana: number;
  maxMana: number;
  potions: number;
  updatedAt: Timestamp;
}

export interface LeaderboardEntry {
  entryId: string;
  userId: string;
  username: string;
  avatarUrl: string;
  bestFloor: number;
  totalHollowSlain: number;
  score: number;
  runId: string;
  recordedAt: Timestamp;
}

export interface Card {
  cardId: string;
  runId: string;
  userId: string;
  name: string;
  type: 'attack' | 'defense' | 'support' | 'curse';
  manaCost: number;
  effect: string;
  targetType: 'single_enemy' | 'all_enemies' | 'single_unit' | 'all_units';
  acquiredAt: Timestamp;
  source: 'starter' | 'fog_clearing' | 'floor_reward';
}

export interface GameEvent {
  eventId: string;
  runId: string;
  userId: string;
  floorNumber: number;
  eventType: 'shrine' | 'survivor' | 'trap' | 'relic' | 'whisper' | 'merchant';
  title: string;
  description: string;
  choiceMade: 'A' | 'B' | 'C' | '';
  immediateOutcome: string;
  hiddenOutcome: string;
  status: 'pending' | 'resolved';
  resolvedAt: Timestamp | null;
}

// ─── Combat Types (local game state, not persisted directly) ───────────────────

export interface CombatUnit {
  unitId: string;
  name: string;
  class: string;
  health: number;
  maxHealth: number;
  attackPower: number;
  status: 'alive' | 'fallen';
  statusEffects: string[];
  isShielded?: boolean;
  isInvisible?: boolean;
  isEmpowered?: boolean;
}

export interface CombatEnemy {
  id: string;
  name: string;
  type: 'knight' | 'wraith' | 'dragon' | 'mage' | 'boss';
  health: number;
  maxHealth: number;
  attackPower: number;
  attackSpeed: number;
  isBoss: boolean;
  statusEffects: string[];
  phase?: number;
}

export interface CombatCard {
  cardId: string;
  name: string;
  type: 'attack' | 'defense' | 'support' | 'curse';
  manaCost: number;
  effect: string;
  targetType: 'single_enemy' | 'all_enemies' | 'single_unit' | 'all_units';
}

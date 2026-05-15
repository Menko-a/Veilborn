import { CombatEnemy } from '../types';

export type EnemyType = 'knight' | 'wraith' | 'dragon' | 'mage' | 'boss';

interface EnemyTemplate {
  name: string;
  type: EnemyType;
  baseHealth: number;
  baseAttackPower: number;
  attackSpeed: number; // ms between attacks
  isBoss: boolean;
}

const ENEMY_TEMPLATES: EnemyTemplate[] = [
  {
    name: 'Hollow Knight',
    type: 'knight',
    baseHealth: 80,
    baseAttackPower: 15,
    attackSpeed: 3000,
    isBoss: false,
  },
  {
    name: 'Hollow Wraith',
    type: 'wraith',
    baseHealth: 45,
    baseAttackPower: 8,
    attackSpeed: 1500,
    isBoss: false,
  },
  {
    name: 'Feral Dragon',
    type: 'dragon',
    baseHealth: 100,
    baseAttackPower: 20,
    attackSpeed: 4000,
    isBoss: false,
  },
  {
    name: 'Hollow Mage',
    type: 'mage',
    baseHealth: 60,
    baseAttackPower: 12,
    attackSpeed: 2500,
    isBoss: false,
  },
];

const BOSS_TEMPLATE: EnemyTemplate = {
  name: 'The Hollow Sovereign',
  type: 'boss',
  baseHealth: 400,
  baseAttackPower: 30,
  attackSpeed: 2000,
  isBoss: true,
};

export interface GeneratedFloor {
  enemies: CombatEnemy[];
  veilTimerSeconds: number;
  shardsReward: number;
}

export const generateFloor = (floorNumber: number): GeneratedFloor => {
  const scaleFactor = 1 + (floorNumber - 1) * 0.15;
  const isBoss = floorNumber === 10;

  if (isBoss) {
    const boss: CombatEnemy = {
      id: `boss-${Date.now()}`,
      name: BOSS_TEMPLATE.name,
      type: BOSS_TEMPLATE.type,
      health: Math.floor(BOSS_TEMPLATE.baseHealth * scaleFactor),
      maxHealth: Math.floor(BOSS_TEMPLATE.baseHealth * scaleFactor),
      attackPower: Math.floor(BOSS_TEMPLATE.baseAttackPower * scaleFactor),
      attackSpeed: BOSS_TEMPLATE.attackSpeed,
      isBoss: true,
      statusEffects: [],
      phase: 1,
    };
    return {
      enemies: [boss],
      veilTimerSeconds: 120,
      shardsReward: 150,
    };
  }

  const enemyCount = Math.min(3 + Math.floor(floorNumber / 2), 7);
  const enemies: CombatEnemy[] = [];

  for (let i = 0; i < enemyCount; i++) {
    const template = ENEMY_TEMPLATES[Math.floor(Math.random() * ENEMY_TEMPLATES.length)];
    const health = Math.floor(template.baseHealth * scaleFactor);
    enemies.push({
      id: `enemy-${i}-${Date.now()}`,
      name: template.name,
      type: template.type,
      health,
      maxHealth: health,
      attackPower: Math.floor(template.baseAttackPower * scaleFactor),
      attackSpeed: template.attackSpeed,
      isBoss: false,
      statusEffects: [],
    });
  }

  const veilTimer = Math.max(90 - (floorNumber - 1) * 5, 45);
  const shardsReward = 20 + floorNumber * 10;

  return { enemies, veilTimerSeconds: veilTimer, shardsReward };
};

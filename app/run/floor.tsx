import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import useAuth from '@/src/hooks/useAuth';
import useRun from '@/src/hooks/useRun';
import { CombatUnit, CombatEnemy, CombatCard } from '@/src/types';
import { generateFloor } from '@/src/utils/generateFloor';
import { getCardDefinition } from '@/src/constants/cardTypes';
import { createFloor, completeFloor } from '@/src/services/floorService';
import { batchUpdateUnits } from '@/src/services/unitService';
import { addShards, updateResources } from '@/src/services/resourceService';
import { logAndComplete } from '@/src/services/transactionService';
import { advanceFloor, endRun } from '@/src/services/runService';
import { updateUserProfile } from '@/src/services/authService';
import UnitCard from '@/src/components/UnitCard';
import AbilityCard from '@/src/components/AbilityCard';
import VeilTimer from '@/src/components/VeilTimer';
import ShardCounter from '@/src/components/ShardCounter';
import { COLORS, FONTS, SPACING, RADIUS, S } from '@/src/constants/theme';

const { width } = Dimensions.get('window');
type GamePhase = 'combat' | 'won' | 'lost';

export default function FloorScreen() {
  const router = useRouter();
  const { firebaseUser, userProfile } = useAuth();
  const { activeRun, currentFloor, setCurrentFloor, draftedUnits, setDraftedUnits, hand, shards, setShards, hollowSlain, setHollowSlain } = useRun();

  // ─── Combat State ──────────────────────────────────────────────────────────────
  const [combatUnits, setCombatUnits] = useState<CombatUnit[]>(() =>
    draftedUnits.filter((u) => u.status === 'alive').map((u) => ({
      unitId: u.unitId, name: u.name, class: u.class,
      health: u.health, maxHealth: u.maxHealth, attackPower: u.attackPower,
      status: u.status, statusEffects: [],
    }))
  );
  const [enemies, setEnemies] = useState<CombatEnemy[]>([]);
  const [mana, setMana] = useState(5);
  const maxMana = 10;
  const [veilSeconds, setVeilSeconds] = useState(90);
  const maxVeilSeconds = useRef(90);
  const [selectedCard, setSelectedCard] = useState<CombatCard | null>(null);
  const [phase, setPhase] = useState<GamePhase>('combat');
  const [combatLog, setCombatLog] = useState<string[]>([]);
  const [floorId, setFloorId] = useState('');
  const [localSlain, setLocalSlain] = useState(0);
  const [saving, setSaving] = useState(false);

  // ─── Refs for stale closure prevention ────────────────────────────────────────
  const unitsRef = useRef<CombatUnit[]>(combatUnits);
  const enemiesRef = useRef<CombatEnemy[]>(enemies);
  const manaRef = useRef(5);
  const phaseRef = useRef<GamePhase>('combat');
  const veilRef = useRef(90);
  const localSlainRef = useRef(0);

  useEffect(() => { unitsRef.current = combatUnits; }, [combatUnits]);
  useEffect(() => { enemiesRef.current = enemies; }, [enemies]);
  useEffect(() => { manaRef.current = mana; }, [mana]);
  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { veilRef.current = veilSeconds; }, [veilSeconds]);
  useEffect(() => { localSlainRef.current = localSlain; }, [localSlain]);

  const gameLoopRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const lastEnemyAttackTime = useRef<Record<string, number>>({});

  const addLog = useCallback((msg: string) => {
    setCombatLog((prev) => [msg, ...prev].slice(0, 8));
  }, []);

  // ─── Game Setup ────────────────────────────────────────────────────────────────
  useEffect(() => {
    const setup = async () => {
      if (!firebaseUser || !activeRun) return;
      const floorData = generateFloor(currentFloor);
      maxVeilSeconds.current = floorData.veilTimerSeconds;
      setVeilSeconds(floorData.veilTimerSeconds);
      veilRef.current = floorData.veilTimerSeconds;
      setEnemies(floorData.enemies);
      enemiesRef.current = floorData.enemies;

      try {
        const fId = await createFloor(
          activeRun.runId,
          firebaseUser.uid,
          currentFloor,
          floorData.enemies.length
        );
        setFloorId(fId);
      } catch {}
    };
    setup();
  }, []);

  // ─── Main Game Loop ────────────────────────────────────────────────────────────
  useEffect(() => {
    gameLoopRef.current = setInterval(() => {
      if (phaseRef.current !== 'combat') return;

      const now = Date.now();
      const currentUnits = [...unitsRef.current];
      const currentEnemies = [...enemiesRef.current];
      let unitsChanged = false;

      // Enemy attacks
      const aliveEnemies = currentEnemies.filter((e) => e.health > 0);
      const aliveUnits = currentUnits.filter((u) => u.status === 'alive');

      aliveEnemies.forEach((enemy) => {
        const lastAttack = lastEnemyAttackTime.current[enemy.id] ?? 0;
        if (now - lastAttack < enemy.attackSpeed) return;
        lastEnemyAttackTime.current[enemy.id] = now;

        if (aliveUnits.length === 0) return;

        const isDragon = enemy.type === 'dragon';
        const targets = isDragon ? aliveUnits : [aliveUnits[Math.floor(Math.random() * aliveUnits.length)]];

        targets.forEach((target) => {
          const unitIdx = currentUnits.findIndex((u) => u.unitId === target.unitId);
          if (unitIdx === -1) return;
          const unit = currentUnits[unitIdx];
          if (unit.statusEffects.includes('invisible')) {
            addLog(`👤 ${enemy.name} attacks ${unit.name} — MISSES! (Hidden)`);
            // Remove invisibility after dodge
            currentUnits[unitIdx] = { ...unit, statusEffects: unit.statusEffects.filter(s => s !== 'invisible') };
            return;
          }
          const dmg = unit.statusEffects.includes('shielded')
            ? 0
            : Math.floor(enemy.attackPower * (1 + Math.random() * 0.2));
          const newHp = Math.max(0, unit.health - dmg);
          currentUnits[unitIdx] = {
            ...unit,
            health: newHp,
            status: newHp <= 0 ? 'fallen' : 'alive',
            statusEffects: unit.statusEffects.includes('shielded')
              ? unit.statusEffects.filter(s => s !== 'shielded')
              : unit.statusEffects,
          };
          unitsChanged = true;
          if (unit.statusEffects.includes('shielded')) {
            addLog(`🛡 ${enemy.name} attacks ${unit.name} — BLOCKED!`);
          } else if (newHp <= 0) {
            addLog(`💀 ${unit.name} has FALLEN!`);
          } else {
            addLog(`⚔ ${enemy.name} → ${unit.name}: -${dmg} HP`);
          }
        });
      });

      // Boss phase change
      const boss = currentEnemies.find((e) => e.isBoss);
      if (boss) {
        const hpPercent = boss.health / boss.maxHealth;
        const newPhase = hpPercent > 0.66 ? 1 : hpPercent > 0.33 ? 2 : 3;
        if (newPhase !== boss.phase) {
          setEnemies((prev) => prev.map((e) => e.isBoss ? { ...e, phase: newPhase, attackSpeed: Math.max(800, e.attackSpeed - 400) } : e));
          addLog(`⚡ The Hollow Sovereign enters Phase ${newPhase}!`);
        }
      }

      if (unitsChanged) setCombatUnits([...currentUnits]);

      // Win/Lose checks
      const allEnemiesDead = currentEnemies.every((e) => e.health <= 0);
      const allUnitsFallen = currentUnits.every((u) => u.status === 'fallen');
      const veilExpired = veilRef.current <= 0;

      if (allEnemiesDead) {
        setPhase('won');
        phaseRef.current = 'won';
        addLog('✦ All Hollow defeated! Floor cleared!');
        clearInterval(gameLoopRef.current);
      } else if (allUnitsFallen || veilExpired) {
        setPhase('lost');
        phaseRef.current = 'lost';
        addLog(veilExpired ? '🌀 The Veil consumed you...' : '💀 All Remnants have fallen...');
        clearInterval(gameLoopRef.current);
      }
    }, 500);

    // Veil timer
    const veilTimer = setInterval(() => {
      if (phaseRef.current !== 'combat') return;
      setVeilSeconds((s) => {
        const next = s - 1;
        veilRef.current = next;
        return next;
      });
    }, 1000);

    // Mana regen
    const manaRegen = setInterval(() => {
      if (phaseRef.current !== 'combat') return;
      setMana((m) => {
        const next = Math.min(maxMana, m + 1);
        manaRef.current = next;
        return next;
      });
    }, 2000);

    return () => {
      clearInterval(gameLoopRef.current);
      clearInterval(veilTimer);
      clearInterval(manaRegen);
    };
  }, []);

  // ─── Card Playing ──────────────────────────────────────────────────────────────
  const selectCard = (card: CombatCard) => {
    if (phase !== 'combat') return;
    if (mana < card.manaCost) return;
    setSelectedCard((prev) => (prev?.cardId === card.cardId ? null : card));
  };

  const applyCardToTarget = useCallback(
    (targetId: string, targetType: 'unit' | 'enemy') => {
      if (!selectedCard || phase !== 'combat') return;
      if (mana < selectedCard.manaCost) return;

      const def = getCardDefinition(selectedCard.name);
      const empoweredMult = combatUnits.some((u) => u.statusEffects.includes('empowered')) ? 1.5 : 1;

      setMana((m) => m - selectedCard.manaCost);

      if (targetType === 'enemy') {
        const baseDmg = Math.floor((def?.damage ?? 15) * empoweredMult);

        setEnemies((prev) => {
          const next = prev.map((e) => {
            if (selectedCard.targetType === 'all_enemies') {
              const newHp = Math.max(0, e.health - baseDmg);
              if (e.health > 0 && newHp <= 0) setLocalSlain((s) => s + 1);
              if (selectedCard.effect === 'deal_aoe_damage') {
                addLog(`⚡ Volt Bolt strikes all enemies for ${baseDmg} dmg!`);
              }
              return { ...e, health: newHp };
            }
            if (e.id !== targetId) return e;
            let dmg = baseDmg;
            if (selectedCard.effect === 'double_strike') dmg *= 2;
            const newHp = Math.max(0, e.health - dmg);
            if (e.health > 0 && newHp <= 0) setLocalSlain((s) => s + 1);
            if (selectedCard.effect === 'burn_dot') {
              addLog(`🔥 Ruinfire ignites ${e.name} for ${dmg} dmg!`);
              return { ...e, health: newHp, statusEffects: [...e.statusEffects, 'burning'] };
            }
            addLog(`⚔️ ${selectedCard.name} → ${e.name}: -${dmg} HP`);
            return { ...e, health: newHp };
          });
          return next;
        });
      }

      if (targetType === 'unit') {
        setCombatUnits((prev) =>
          prev.map((u) => {
            if (selectedCard.targetType === 'all_units') {
              const healed = Math.min(u.maxHealth, u.health + (def?.healing ?? 20));
              if (selectedCard.effect === 'empower_all') {
                addLog(`🌀 Veil Surge empowers ALL Remnants!`);
                return { ...u, statusEffects: [...new Set([...u.statusEffects, 'empowered'])] };
              }
              if (selectedCard.effect === 'squad_heal') {
                addLog(`💚 Elixir heals squad for ${def?.healing ?? 20} HP`);
                return { ...u, health: healed };
              }
              return u;
            }
            if (u.unitId !== targetId) return u;
            if (selectedCard.effect === 'heal_unit') {
              const healed = Math.min(u.maxHealth, u.health + (def?.healing ?? 25));
              addLog(`💚 Mend restores ${healed - u.health} HP to ${u.name}`);
              return { ...u, health: healed };
            }
            if (selectedCard.effect === 'shield') {
              addLog(`🛡 ${u.name} is shielded!`);
              return { ...u, statusEffects: [...new Set([...u.statusEffects, 'shielded'])] };
            }
            if (selectedCard.effect === 'invisibility') {
              addLog(`👤 ${u.name} fades into the Veil!`);
              return { ...u, statusEffects: [...new Set([...u.statusEffects, 'invisible'])] };
            }
            if (selectedCard.effect === 'revive_once' && u.status === 'fallen') {
              addLog(`💀 ${u.name} rises for one final strike!`);
              return { ...u, health: 20, status: 'alive', statusEffects: ['last_stand'] };
            }
            return u;
          })
        );
      }

      // Auto-apply AoE cards
      if (
        selectedCard.targetType === 'all_enemies' ||
        selectedCard.targetType === 'all_units'
      ) {
        // Already applied above in the map
      }

      setSelectedCard(null);
    },
    [selectedCard, mana, phase, combatUnits]
  );

  const playCardOnTap = (card: CombatCard) => {
    if (card.targetType === 'all_enemies') {
      applyCardToTarget('all', 'enemy');
      return;
    }
    if (card.targetType === 'all_units') {
      applyCardToTarget('all', 'unit');
      return;
    }
    selectCard(card);
  };

  // ─── End-of-combat persistence ─────────────────────────────────────────────────
  const handleFloorEnd = useCallback(async () => {
    if (!firebaseUser || !activeRun || saving) return;
    setSaving(true);
    const won = phase === 'won';
    const floorData = generateFloor(currentFloor);

    try {
      // Sync unit health to Firestore
      await batchUpdateUnits(
        combatUnits.map((u) => ({ unitId: u.unitId, health: u.health, status: u.status }))
      );
      setDraftedUnits(draftedUnits.map((du) => {
        const cu = combatUnits.find((u) => u.unitId === du.unitId);
        return cu ? { ...du, health: cu.health, status: cu.status } : du;
      }));

      if (floorId) {
        await completeFloor(
          floorId,
          localSlain,
          veilSeconds <= 0,
          won ? 'cleared' : 'failed',
          won ? floorData.shardsReward : 0
        );
      }

      const totalSlain = hollowSlain + localSlain;

      if (won) {
        const newShards = shards + floorData.shardsReward;
        setShards(newShards);
        setHollowSlain(totalSlain);
        await addShards(firebaseUser.uid, floorData.shardsReward);
        await logAndComplete(
          firebaseUser.uid, activeRun.runId, 'shard_earn',
          floorData.shardsReward, floorId,
          `Floor ${currentFloor} cleared — ${floorData.shardsReward} Shards`
        );
        await advanceFloor(activeRun.runId, currentFloor, newShards, totalSlain);
        // Update user bestFloor
        if (currentFloor > (userProfile?.bestFloor ?? 0)) {
          await updateUserProfile(firebaseUser.uid, {
            bestFloor: currentFloor,
            totalShardsEarned: (userProfile?.totalShardsEarned ?? 0) + floorData.shardsReward,
          });
        }

        // Navigate
        if (currentFloor >= 10) {
          setCurrentFloor(currentFloor + 1);
          router.push('/run/summary');
        } else if (currentFloor % 3 === 0) {
          setCurrentFloor(currentFloor + 1);
          router.push('/run/clearing');
        } else {
          setCurrentFloor(currentFloor + 1);
          router.push('/run/event');
        }
      } else {
        // Run failed
        await endRun(activeRun.runId, 'failed', {
          totalFloorsCleared: currentFloor - 1,
          shardsEarned: shards,
          hollowSlain: totalSlain,
        });
        setHollowSlain(totalSlain);
        router.push('/run/summary');
      }
    } catch (e) {
      Alert.alert('Error', 'Failed to save floor results.');
    } finally {
      setSaving(false);
    }
  }, [phase, firebaseUser, activeRun, currentFloor, combatUnits, localSlain, floorId, shards, hollowSlain, saving]);

  const handCards: CombatCard[] = hand.slice(0, 4).map((c) => ({
    cardId: c.cardId, name: c.name, type: c.type,
    manaCost: c.manaCost, effect: c.effect, targetType: c.targetType,
  }));

  const manaPercent = mana / maxMana;
  const aliveEnemies = enemies.filter((e) => e.health > 0);
  const aliveUnits = combatUnits.filter((u) => u.status === 'alive');

  return (
    <SafeAreaView style={S.safeArea} edges={['top']}>
      {/* ─── HUD ─────────────────────────────────────────────────────────────── */}
      <View style={styles.hud}>
        <View style={styles.hudLeft}>
          <Text style={styles.floorLabel}>FLOOR {currentFloor}</Text>
          <ShardCounter shards={shards} size="sm" />
        </View>
        <View style={styles.hudCenter}>
          <VeilTimer seconds={veilSeconds} maxSeconds={maxVeilSeconds.current} danger={veilSeconds <= 20} />
        </View>
        <View style={styles.hudRight}>
          <Text style={styles.manaLabel}>MANA</Text>
          <View style={styles.manaBarBg}>
            <View style={[styles.manaBar, { width: `${manaPercent * 100}%` as any }]} />
          </View>
          <Text style={styles.manaText}>{mana}/{maxMana}</Text>
        </View>
      </View>

      {/* ─── Battlefield ─────────────────────────────────────────────────────── */}
      <View style={styles.battlefield}>
        {/* Remnants */}
        <View style={styles.unitsColumn}>
          <Text style={styles.colLabel}>REMNANTS</Text>
          <ScrollView showsVerticalScrollIndicator={false}>
            {combatUnits.map((unit) => (
              <UnitCard
                key={unit.unitId}
                unit={unit}
                compact
                isTarget={selectedCard?.targetType === 'single_unit'}
                onPress={() => {
                  if (selectedCard?.targetType === 'single_unit' && unit.status === 'alive') {
                    applyCardToTarget(unit.unitId, 'unit');
                  }
                }}
              />
            ))}
          </ScrollView>
        </View>

        {/* VS divider */}
        <View style={styles.vsBlock}>
          <Text style={styles.vsText}>VS</Text>
          <Text style={styles.slainText}>{localSlain} slain</Text>
        </View>

        {/* Enemies */}
        <View style={styles.enemiesColumn}>
          <Text style={styles.colLabelRed}>THE HOLLOW</Text>
          <ScrollView showsVerticalScrollIndicator={false}>
            {enemies.map((enemy) => {
              const hpPct = Math.max(0, enemy.health / enemy.maxHealth);
              const isDead = enemy.health <= 0;
              return (
                <TouchableOpacity
                  key={enemy.id}
                  style={[
                    styles.enemyCard,
                    isDead && styles.enemyCardDead,
                    selectedCard?.targetType === 'single_enemy' && !isDead && styles.enemyCardTargeted,
                  ]}
                  onPress={() => {
                    if (!isDead && selectedCard?.targetType === 'single_enemy') {
                      applyCardToTarget(enemy.id, 'enemy');
                    }
                  }}
                  disabled={isDead}
                >
                  <Text style={styles.enemyName} numberOfLines={1}>{enemy.isBoss ? '👑 ' : ''}{enemy.name}</Text>
                  <View style={styles.enemyHpBg}>
                    <View style={[styles.enemyHp, { width: `${hpPct * 100}%` as any }]} />
                  </View>
                  <Text style={styles.enemyHpText}>{enemy.health}/{enemy.maxHealth}</Text>
                  {isDead && <Text style={styles.deadLabel}>SLAIN</Text>}
                  {enemy.phase && enemy.phase > 1 && (
                    <Text style={styles.phaseLabel}>Phase {enemy.phase}</Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </View>

      {/* ─── Combat Log ──────────────────────────────────────────────────────── */}
      <View style={styles.logContainer}>
        {combatLog.slice(0, 3).map((msg, i) => (
          <Text key={i} style={[styles.logText, { opacity: 1 - i * 0.3 }]}>{msg}</Text>
        ))}
      </View>

      {/* ─── Hand ────────────────────────────────────────────────────────────── */}
      <View style={styles.handContainer}>
        {handCards.map((card) => (
          <AbilityCard
            key={card.cardId}
            card={card}
            currentMana={mana}
            isSelected={selectedCard?.cardId === card.cardId}
            onPress={() => playCardOnTap(card)}
            disabled={phase !== 'combat'}
          />
        ))}
        {handCards.length < 4 && Array.from({ length: 4 - handCards.length }).map((_, i) => (
          <View key={`empty-${i}`} style={styles.emptySlot}>
            <Text style={styles.emptySlotText}>—</Text>
          </View>
        ))}
      </View>

      {/* ─── Phase overlays ──────────────────────────────────────────────────── */}
      {phase !== 'combat' && (
        <View style={styles.overlay}>
          <View style={styles.overlayCard}>
            {phase === 'won' ? (
              <>
                <Text style={styles.overlayTitle}>✦ FLOOR CLEARED ✦</Text>
                <Text style={styles.overlayText}>The Hollow have fallen.</Text>
                <Text style={styles.overlayStats}>
                  💎 +{generateFloor(currentFloor).shardsReward} Shards
                  {'  '}⚔ {localSlain} Hollow Slain
                </Text>
              </>
            ) : (
              <>
                <Text style={[styles.overlayTitle, { color: COLORS.dangerLight }]}>
                  💀 FELL TO THE VEIL
                </Text>
                <Text style={styles.overlayText}>
                  {veilSeconds <= 0 ? 'The Veil consumed your squad.' : 'All Remnants have fallen.'}
                </Text>
              </>
            )}
            <TouchableOpacity
              style={[styles.continueBtn, saving && { opacity: 0.6 }]}
              onPress={handleFloorEnd}
              disabled={saving}
            >
              <Text style={styles.continueBtnText}>
                {saving ? 'SAVING...' : phase === 'won' ? '▼ DESCEND DEEPER' : '⚑ VIEW SUMMARY'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Selected card hint */}
      {selectedCard && phase === 'combat' && (
        <View style={styles.selectedHint}>
          <Text style={styles.selectedHintText}>
            {selectedCard.targetType === 'single_enemy'
              ? '→ TAP AN ENEMY'
              : '→ TAP A REMNANT'}
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  hud: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: SPACING.sm,
  },
  hudLeft: { alignItems: 'flex-start', gap: 4, minWidth: 80 },
  hudCenter: { flex: 1 },
  hudRight: { minWidth: 70, alignItems: 'flex-end' },
  floorLabel: {
    fontFamily: FONTS.mono,
    color: COLORS.gold,
    fontSize: 11,
    letterSpacing: 1,
  },
  manaLabel: {
    fontFamily: FONTS.mono,
    color: COLORS.manaLight,
    fontSize: 9,
    letterSpacing: 1,
  },
  manaBarBg: {
    width: 60,
    height: 6,
    backgroundColor: COLORS.veil,
    borderRadius: RADIUS.round,
    overflow: 'hidden',
    marginTop: 2,
  },
  manaBar: {
    height: '100%',
    backgroundColor: COLORS.mana,
    borderRadius: RADIUS.round,
  },
  manaText: {
    fontFamily: FONTS.mono,
    color: COLORS.manaLight,
    fontSize: 10,
    marginTop: 2,
  },

  battlefield: {
    flex: 1,
    flexDirection: 'row',
    padding: SPACING.sm,
    gap: SPACING.xs,
  },
  unitsColumn: { flex: 1 },
  enemiesColumn: { flex: 1 },
  colLabel: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 9,
    letterSpacing: 1,
    textAlign: 'center',
    marginBottom: 4,
  },
  colLabelRed: {
    fontFamily: FONTS.mono,
    color: COLORS.dangerLight,
    fontSize: 9,
    letterSpacing: 1,
    textAlign: 'center',
    marginBottom: 4,
  },
  vsBlock: { width: 32, alignItems: 'center', justifyContent: 'center' },
  vsText: {
    fontFamily: FONTS.display,
    color: COLORS.textMuted,
    fontSize: 10,
  },
  slainText: {
    fontFamily: FONTS.mono,
    color: COLORS.gold,
    fontSize: 8,
    marginTop: 4,
    textAlign: 'center',
  },

  enemyCard: {
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.danger + '55',
    borderRadius: RADIUS.sm,
    padding: SPACING.xs,
    marginBottom: 4,
    minHeight: 52,
  },
  enemyCardDead: { opacity: 0.35 },
  enemyCardTargeted: { borderColor: COLORS.gold, borderWidth: 1.5 },
  enemyName: {
    fontFamily: FONTS.mono,
    color: COLORS.dangerLight,
    fontSize: 9,
    marginBottom: 3,
  },
  enemyHpBg: {
    height: 5,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.round,
    overflow: 'hidden',
    marginBottom: 2,
  },
  enemyHp: {
    height: '100%',
    backgroundColor: COLORS.danger,
    borderRadius: RADIUS.round,
  },
  enemyHpText: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 8,
  },
  deadLabel: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 8,
    textAlign: 'center',
    marginTop: 2,
  },
  phaseLabel: {
    fontFamily: FONTS.mono,
    color: COLORS.accentGlow,
    fontSize: 8,
    marginTop: 2,
  },

  logContainer: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
    minHeight: 42,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  logText: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 9,
    lineHeight: 13,
  },

  handContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.sm,
    gap: SPACING.xs,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  emptySlot: {
    width: 82,
    minHeight: 110,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptySlotText: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 16,
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  overlayCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    width: width * 0.8,
  },
  overlayTitle: {
    fontFamily: FONTS.display,
    color: COLORS.gold,
    fontSize: 20,
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  overlayText: {
    fontFamily: FONTS.body,
    color: COLORS.textMuted,
    fontSize: 14,
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  overlayStats: {
    fontFamily: FONTS.mono,
    color: COLORS.gold,
    fontSize: 13,
    marginBottom: SPACING.lg,
  },
  continueBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
  },
  continueBtnText: {
    fontFamily: FONTS.display,
    color: COLORS.text,
    fontSize: 13,
    letterSpacing: 1,
  },
  selectedHint: {
    position: 'absolute',
    bottom: 140,
    alignSelf: 'center',
    backgroundColor: COLORS.gold,
    borderRadius: RADIUS.round,
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
  },
  selectedHintText: {
    fontFamily: FONTS.mono,
    color: COLORS.background,
    fontSize: 11,
    letterSpacing: 1,
  },
});

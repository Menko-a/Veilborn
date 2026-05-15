import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import useAuth from '@/src/hooks/useAuth';
import useRun from '@/src/hooks/useRun';
import useResources from '@/src/hooks/useResources';
import { getRandomPerks, PerkDefinition } from '@/src/constants/perkTypes';
import { ALL_CARDS, CardDefinition } from '@/src/constants/cardTypes';
import { ALL_UNIT_NAMES, UNIT_DEFINITIONS, UnitName } from '@/src/constants/unitTypes';
import { addPerk } from '@/src/services/perkService';
import { addCard } from '@/src/services/cardService';
import { draftUnit } from '@/src/services/unitService';
import { updateResources, spendShards } from '@/src/services/resourceService';
import { logAndComplete } from '@/src/services/transactionService';
import PerkCard from '@/src/components/PerkCard';
import ShardCounter from '@/src/components/ShardCounter';
import { COLORS, FONTS, SPACING, RADIUS, S } from '@/src/constants/theme';
import { Unit } from '@/src/types';

type ClearingSection = 'perk' | 'card' | 'recruit' | 'rest' | 'done';

const REST_COST = 30;

export default function FogClearingScreen() {
  const router = useRouter();
  const { firebaseUser } = useAuth();
  const { activeRun, currentFloor, draftedUnits, setDraftedUnits, hand, setHand, shards, setShards } = useRun();
  const { resources } = useResources(firebaseUser?.uid ?? null);
  const liveShards = resources?.shards ?? shards;

  const [section, setSection] = useState<ClearingSection>('perk');
  const [perkOptions] = useState<PerkDefinition[]>(() => getRandomPerks(3));
  const [cardOptions] = useState<CardDefinition[]>(() => {
    const ownedNames = hand.map((c) => c.name);
    const unowned = ALL_CARDS.filter((c) => !ownedNames.includes(c.name));
    const pool = unowned.length >= 3 ? unowned : ALL_CARDS;
    return pool.sort(() => Math.random() - 0.5).slice(0, 3);
  });
  const [recruitOptions] = useState<UnitName[]>(() => {
    const alive = draftedUnits.filter((u) => u.status === 'alive').map((u) => u.name);
    const available = ALL_UNIT_NAMES.filter((n) => !alive.includes(n));
    const pool = available.length > 0 ? available : ALL_UNIT_NAMES;
    return pool.sort(() => Math.random() - 0.5).slice(0, 2) as UnitName[];
  });
  const [saving, setSaving] = useState(false);

  const handlePerkSelect = async (perk: PerkDefinition) => {
    if (!firebaseUser || !activeRun) return;
    setSaving(true);
    try {
      const perkId = await addPerk(firebaseUser.uid, activeRun.runId, perk, 'fog_clearing');
      await logAndComplete(firebaseUser.uid, activeRun.runId, 'perk_select', 0, perkId, `Perk selected: ${perk.name}`);
      Alert.alert('Perk Acquired', `"${perk.name}" has been bound to your descent.`);
      setSection('card');
    } catch {
      Alert.alert('Error', 'Failed to select perk.');
    } finally {
      setSaving(false);
    }
  };

  const handleCardAdd = async (card: CardDefinition) => {
    if (!firebaseUser || !activeRun) return;
    setSaving(true);
    try {
      const cardId = await addCard(firebaseUser.uid, activeRun.runId, card, 'fog_clearing');
      await logAndComplete(firebaseUser.uid, activeRun.runId, 'card_upgrade', 0, cardId, `Card acquired: ${card.name}`);
      setHand([...hand, {
        cardId,
        runId: activeRun.runId,
        userId: firebaseUser.uid,
        name: card.name,
        type: card.type,
        manaCost: card.manaCost,
        effect: card.effect,
        targetType: card.targetType,
        source: 'fog_clearing',
        acquiredAt: null as any,
      }]);
      Alert.alert('Card Added', `"${card.name}" added to your deck.`);
      setSection('recruit');
    } catch {
      Alert.alert('Error', 'Failed to add card.');
    } finally {
      setSaving(false);
    }
  };

  const handleSkipCard = () => setSection('recruit');

  const handleRecruit = async (unitName: UnitName) => {
    if (!firebaseUser || !activeRun) return;
    setSaving(true);
    try {
      const def = UNIT_DEFINITIONS[unitName];
      const unitId = await draftUnit(firebaseUser.uid, activeRun.runId, unitName);
      await logAndComplete(firebaseUser.uid, activeRun.runId, 'unit_draft', 0, unitId, `Recruited Remnant: ${unitName}`);
      const newUnit: Unit = {
        unitId, runId: activeRun.runId, userId: firebaseUser.uid,
        name: def.name, class: def.class, health: def.baseHealth, maxHealth: def.maxHealth,
        attackPower: def.baseAttackPower, status: 'alive', portraitUrl: '', recruitedAt: null as any,
      };
      setDraftedUnits([...draftedUnits, newUnit]);
      Alert.alert('Remnant Recruited', `${def.name} joins your squad.`);
      setSection('rest');
    } catch {
      Alert.alert('Error', 'Failed to recruit unit.');
    } finally {
      setSaving(false);
    }
  };

  const handleSkipRecruit = () => setSection('rest');

  const handleRest = async () => {
    if (!firebaseUser || !activeRun) return;
    if (liveShards < REST_COST) {
      Alert.alert('Insufficient Shards', `Rest costs ${REST_COST} Shards.`);
      return;
    }
    setSaving(true);
    try {
      await spendShards(firebaseUser.uid, REST_COST);
      setShards(Math.max(0, shards - REST_COST));
      const healedUnits = draftedUnits.map((u) => ({
        ...u,
        health: Math.min(u.maxHealth, u.health + 30),
      }));
      setDraftedUnits(healedUnits);
      await logAndComplete(firebaseUser.uid, activeRun.runId, 'heal', REST_COST, activeRun.runId, 'Squad rested and healed +30 HP');
      Alert.alert('The Squad Rests', 'All Remnants recover 30 HP in the Fog Clearing.');
      setSection('done');
    } catch {
      Alert.alert('Error', 'Failed to rest.');
    } finally {
      setSaving(false);
    }
  };

  const handleContinue = () => {
    router.push('/run/event');
  };

  return (
    <SafeAreaView style={S.safeArea}>
      <View style={styles.header}>
        <Text style={styles.title}>🌫️ FOG CLEARING</Text>
        <Text style={styles.subtitle}>A rare moment of safety within the Rift</Text>
        <View style={styles.headerRight}>
          <ShardCounter shards={liveShards} size="sm" />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Progress indicators */}
        <View style={styles.progressRow}>
          {(['perk', 'card', 'recruit', 'rest', 'done'] as ClearingSection[]).map((s, i) => (
            <View key={s} style={[styles.progressStep, section === s && styles.progressStepActive]} />
          ))}
        </View>

        {/* ─── Perk Selection ─ */}
        {section === 'perk' && (
          <View>
            <Text style={styles.sectionTitle}>⁂ CHOOSE A PERK</Text>
            <Text style={styles.sectionDesc}>The Fog gifts you one of these boons for the rest of your descent.</Text>
            {perkOptions.map((perk) => (
              <PerkCard
                key={perk.name}
                perk={perk}
                onPress={() => !saving && handlePerkSelect(perk)}
              />
            ))}
            {saving && <ActivityIndicator color={COLORS.accent} style={{ marginTop: SPACING.md }} />}
          </View>
        )}

        {/* ─── Card Selection ─ */}
        {section === 'card' && (
          <View>
            <Text style={styles.sectionTitle}>🃏 ADD A CARD</Text>
            <Text style={styles.sectionDesc}>Add one ability card to your deck — or skip.</Text>
            {cardOptions.map((card) => (
              <TouchableOpacity
                key={card.name}
                style={styles.optionCard}
                onPress={() => !saving && handleCardAdd(card)}
              >
                <View style={styles.optionHeader}>
                  <Text style={styles.optionIcon}>{card.icon}</Text>
                  <View style={styles.optionInfo}>
                    <Text style={styles.optionName}>{card.name}</Text>
                    <Text style={styles.optionMeta}>{card.type.toUpperCase()} · {card.manaCost} Mana</Text>
                  </View>
                </View>
                <Text style={styles.optionDesc}>{card.description}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.skipBtn} onPress={handleSkipCard}>
              <Text style={styles.skipText}>SKIP — Keep current deck</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ─── Recruit ─ */}
        {section === 'recruit' && (
          <View>
            <Text style={styles.sectionTitle}>⚔ RECRUIT A REMNANT</Text>
            <Text style={styles.sectionDesc}>A lost soul emerges from the fog, willing to fight.</Text>
            {recruitOptions.map((unitName) => {
              const def = UNIT_DEFINITIONS[unitName];
              return (
                <TouchableOpacity
                  key={unitName}
                  style={styles.optionCard}
                  onPress={() => !saving && handleRecruit(unitName)}
                >
                  <View style={styles.optionHeader}>
                    <Text style={styles.optionIcon}>{def.icon}</Text>
                    <View style={styles.optionInfo}>
                      <Text style={styles.optionName}>{def.name}</Text>
                      <Text style={styles.optionMeta}>{def.class} · HP {def.baseHealth} · ATK {def.baseAttackPower}</Text>
                    </View>
                  </View>
                  <Text style={styles.optionDesc}>{def.description}</Text>
                </TouchableOpacity>
              );
            })}
            <TouchableOpacity style={styles.skipBtn} onPress={handleSkipRecruit}>
              <Text style={styles.skipText}>SKIP — Continue alone</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ─── Rest ─ */}
        {section === 'rest' && (
          <View>
            <Text style={styles.sectionTitle}>💚 REST IN THE CLEARING</Text>
            <Text style={styles.sectionDesc}>Spend {REST_COST} Shards to heal all Remnants for +30 HP.</Text>
            <View style={styles.restCard}>
              <Text style={styles.restCost}>Cost: 💎 {REST_COST} Shards</Text>
              <Text style={styles.restAvail}>Available: 💎 {liveShards}</Text>
              <TouchableOpacity
                style={[styles.restBtn, (liveShards < REST_COST || saving) && styles.restBtnDisabled]}
                onPress={handleRest}
                disabled={liveShards < REST_COST || saving}
              >
                {saving ? (
                  <ActivityIndicator color={COLORS.background} size="small" />
                ) : (
                  <Text style={styles.restBtnText}>REST & HEAL ALL</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity style={styles.skipBtn} onPress={() => setSection('done')}>
                <Text style={styles.skipText}>SKIP — Continue wounded</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ─── Done ─ */}
        {section === 'done' && (
          <View style={styles.doneSection}>
            <Text style={styles.doneIcon}>🌫️</Text>
            <Text style={styles.doneTitle}>Clearing Complete</Text>
            <Text style={styles.doneText}>
              The Fog withdraws. The Rift awaits. Press deeper, Commander.
            </Text>
            <TouchableOpacity style={styles.continueBtn} onPress={handleContinue}>
              <Text style={styles.continueBtnText}>▼ CONTINUE DESCENT</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontFamily: FONTS.display,
    color: COLORS.gold,
    fontSize: 17,
    letterSpacing: 2,
    flex: 1,
  },
  subtitle: {
    fontFamily: FONTS.body,
    color: COLORS.textMuted,
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 2,
  },
  headerRight: { justifyContent: 'center' },
  scroll: { padding: SPACING.md, paddingBottom: SPACING.xxl },
  progressRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginBottom: SPACING.lg,
  },
  progressStep: {
    flex: 1,
    height: 3,
    backgroundColor: COLORS.border,
    borderRadius: RADIUS.round,
  },
  progressStepActive: { backgroundColor: COLORS.gold },
  sectionTitle: {
    fontFamily: FONTS.display,
    color: COLORS.gold,
    fontSize: 14,
    letterSpacing: 2,
    marginBottom: SPACING.sm,
  },
  sectionDesc: {
    fontFamily: FONTS.body,
    color: COLORS.textMuted,
    fontSize: 13,
    fontStyle: 'italic',
    marginBottom: SPACING.lg,
    lineHeight: 19,
  },
  optionCard: {
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  optionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.xs },
  optionIcon: { fontSize: 24, marginRight: SPACING.md },
  optionInfo: { flex: 1 },
  optionName: { fontFamily: FONTS.display, color: COLORS.text, fontSize: 14 },
  optionMeta: { fontFamily: FONTS.mono, color: COLORS.textMuted, fontSize: 10, marginTop: 2 },
  optionDesc: { fontFamily: FONTS.body, color: COLORS.textMuted, fontSize: 13, fontStyle: 'italic' },
  skipBtn: {
    padding: SPACING.md,
    alignItems: 'center',
  },
  skipText: { fontFamily: FONTS.mono, color: COLORS.textMuted, fontSize: 11, letterSpacing: 1 },
  restCard: {
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
  },
  restCost: { fontFamily: FONTS.mono, color: COLORS.gold, fontSize: 14, marginBottom: 4 },
  restAvail: { fontFamily: FONTS.mono, color: COLORS.textMuted, fontSize: 12, marginBottom: SPACING.lg },
  restBtn: {
    backgroundColor: COLORS.successLight,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  restBtnDisabled: { opacity: 0.4 },
  restBtnText: { fontFamily: FONTS.display, color: COLORS.background, fontSize: 13, letterSpacing: 1 },
  doneSection: { alignItems: 'center', paddingTop: SPACING.xl },
  doneIcon: { fontSize: 48, marginBottom: SPACING.lg },
  doneTitle: { fontFamily: FONTS.display, color: COLORS.gold, fontSize: 18, letterSpacing: 2, marginBottom: SPACING.sm },
  doneText: { fontFamily: FONTS.body, color: COLORS.textMuted, fontSize: 14, textAlign: 'center', fontStyle: 'italic', marginBottom: SPACING.xl, maxWidth: 280, lineHeight: 20 },
  continueBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
  },
  continueBtnText: { fontFamily: FONTS.display, color: COLORS.text, fontSize: 13, letterSpacing: 2 },
});

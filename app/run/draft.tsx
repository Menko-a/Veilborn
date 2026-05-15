import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import useAuth from '@/src/hooks/useAuth';
import useRun from '@/src/hooks/useRun';
import { UNIT_DEFINITIONS, UnitName, ALL_UNIT_NAMES } from '@/src/constants/unitTypes';
import { draftUnit } from '@/src/services/unitService';
import { addStarterCards } from '@/src/services/cardService';
import { initResources } from '@/src/services/resourceService';
import { logAndComplete } from '@/src/services/transactionService';
import { Unit } from '@/src/types';
import { COLORS, FONTS, SPACING, RADIUS, S } from '@/src/constants/theme';

export default function DraftScreen() {
  const router = useRouter();
  const { firebaseUser } = useAuth();
  const { activeRun, setDraftedUnits, setHand } = useRun();

  const [selected, setSelected] = useState<UnitName[]>([]);
  const [confirming, setConfirming] = useState(false);

  const MAX_UNITS = 3;

  const toggleUnit = (name: UnitName) => {
    setSelected((prev) => {
      if (prev.includes(name)) return prev.filter((n) => n !== name);
      if (prev.length >= MAX_UNITS) return prev;
      return [...prev, name];
    });
  };

  const handleConfirm = async () => {
    if (!firebaseUser || !activeRun || selected.length < MAX_UNITS) return;
    setConfirming(true);
    try {
      // Draft each unit and log transaction
      const draftedUnitIds: string[] = [];
      for (const unitName of selected) {
        const unitId = await draftUnit(firebaseUser.uid, activeRun.runId, unitName);
        draftedUnitIds.push(unitId);
        await logAndComplete(
          firebaseUser.uid,
          activeRun.runId,
          'unit_draft',
          0,
          unitId,
          `Drafted Remnant: ${unitName}`
        );
      }

      // Build local units for context
      const localUnits: Unit[] = selected.map((name, i) => {
        const def = UNIT_DEFINITIONS[name];
        return {
          unitId: draftedUnitIds[i],
          runId: activeRun.runId,
          userId: firebaseUser.uid,
          name,
          class: def.class,
          health: def.baseHealth,
          maxHealth: def.maxHealth,
          attackPower: def.baseAttackPower,
          status: 'alive',
          portraitUrl: '',
          recruitedAt: null as any,
        };
      });
      setDraftedUnits(localUnits);

      // Add starter cards
      const cardIds = await addStarterCards(firebaseUser.uid, activeRun.runId);

      // Build local hand from starter card defs
      const { STARTER_CARDS } = await import('@/src/constants/cardTypes');
      const localCards = STARTER_CARDS.map((def, i) => ({
        cardId: cardIds[i] ?? `card-${i}`,
        runId: activeRun.runId,
        userId: firebaseUser.uid,
        name: def.name,
        type: def.type,
        manaCost: def.manaCost,
        effect: def.effect,
        targetType: def.targetType,
        source: 'starter' as const,
        acquiredAt: null as any,
      }));
      setHand(localCards);

      // Init resources
      await initResources(firebaseUser.uid, activeRun.runId);

      router.push('/run/event');
    } catch (e) {
      Alert.alert('Error', 'Failed to finalize draft. Please try again.');
    } finally {
      setConfirming(false);
    }
  };

  return (
    <SafeAreaView style={S.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>DRAFT YOUR REMNANTS</Text>
        <Text style={styles.subtitle}>
          Choose {MAX_UNITS} warriors for your descent into the Rift
        </Text>
        <Text style={styles.selectedCount}>
          {selected.length}/{MAX_UNITS} selected
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {ALL_UNIT_NAMES.map((name) => {
          const def = UNIT_DEFINITIONS[name];
          const isSelected = selected.includes(name);
          const selIdx = selected.indexOf(name);

          return (
            <TouchableOpacity
              key={name}
              style={[styles.unitCard, isSelected && styles.unitCardSelected]}
              onPress={() => toggleUnit(name)}
              activeOpacity={0.85}
            >
              <View style={styles.unitTop}>
                <Text style={styles.unitIcon}>{def.icon}</Text>
                <View style={styles.unitInfo}>
                  <Text style={styles.unitName}>{def.name}</Text>
                  <View style={styles.classBadge}>
                    <Text style={styles.unitClass}>{def.class}</Text>
                  </View>
                </View>
                {isSelected && (
                  <View style={styles.selectionBadge}>
                    <Text style={styles.selectionNumber}>{selIdx + 1}</Text>
                  </View>
                )}
              </View>

              <Text style={styles.unitDesc}>{def.description}</Text>

              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statLbl}>HP</Text>
                  <Text style={styles.statVal}>{def.baseHealth}</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLbl}>ATK</Text>
                  <Text style={styles.statVal}>{def.baseAttackPower}</Text>
                </View>
                <View style={[styles.statItem, { flex: 2 }]}>
                  <Text style={styles.statLbl}>SPECIALTY</Text>
                  <Text style={[styles.statVal, { fontSize: 10 }]}>{def.specialty}</Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Confirm button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.confirmBtn,
            (selected.length < MAX_UNITS || confirming) && styles.confirmBtnDisabled,
          ]}
          onPress={handleConfirm}
          disabled={selected.length < MAX_UNITS || confirming}
        >
          {confirming ? (
            <ActivityIndicator color={COLORS.background} size="small" />
          ) : (
            <Text style={styles.confirmText}>
              {selected.length < MAX_UNITS
                ? `PICK ${MAX_UNITS - selected.length} MORE`
                : '⚔ CONFIRM LOADOUT'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontFamily: FONTS.display,
    color: COLORS.gold,
    fontSize: 17,
    letterSpacing: 2,
  },
  subtitle: {
    fontFamily: FONTS.body,
    color: COLORS.textMuted,
    fontSize: 13,
    fontStyle: 'italic',
    marginTop: 4,
  },
  selectedCount: {
    fontFamily: FONTS.mono,
    color: COLORS.accent,
    fontSize: 11,
    letterSpacing: 1,
    marginTop: 6,
  },
  scroll: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  unitCard: {
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  unitCardSelected: {
    borderColor: COLORS.gold,
    backgroundColor: 'rgba(201,168,76,0.07)',
  },
  unitTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  unitIcon: { fontSize: 30, marginRight: SPACING.md },
  unitInfo: { flex: 1 },
  unitName: {
    fontFamily: FONTS.display,
    color: COLORS.text,
    fontSize: 15,
  },
  classBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.accent + '22',
    borderRadius: RADIUS.sm,
    paddingHorizontal: 6,
    paddingVertical: 1,
    marginTop: 2,
  },
  unitClass: {
    fontFamily: FONTS.mono,
    color: COLORS.accentGlow,
    fontSize: 9,
    letterSpacing: 1,
  },
  selectionBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectionNumber: {
    fontFamily: FONTS.mono,
    color: COLORS.background,
    fontSize: 13,
    fontWeight: '700',
  },
  unitDesc: {
    fontFamily: FONTS.body,
    color: COLORS.textMuted,
    fontSize: 13,
    fontStyle: 'italic',
    marginBottom: SPACING.sm,
    lineHeight: 18,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  statItem: { flex: 1 },
  statLbl: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 9,
    letterSpacing: 1,
  },
  statVal: {
    fontFamily: FONTS.mono,
    color: COLORS.gold,
    fontSize: 13,
    marginTop: 1,
  },
  footer: {
    padding: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  confirmBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  confirmBtnDisabled: { opacity: 0.4 },
  confirmText: {
    fontFamily: FONTS.display,
    color: COLORS.background,
    fontSize: 14,
    letterSpacing: 2,
  },
});

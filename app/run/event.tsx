import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import useAuth from '@/src/hooks/useAuth';
import useRun from '@/src/hooks/useRun';
import { EventDefinition, EventChoice, getRandomEvent } from '@/src/constants/eventTypes';
import { createEvent, resolveEvent } from '@/src/services/eventService';
import { generateEventForFloor } from '@/src/utils/generateEvent';
import { resolveEventChoice, EventOutcomeResult } from '@/src/utils/generateEvent';
import { updateResources, getResources, addShards } from '@/src/services/resourceService';
import { addCard, getRunCards } from '@/src/services/cardService';
import { draftUnit } from '@/src/services/unitService';
import { UNIT_DEFINITIONS, ALL_UNIT_NAMES, UnitName } from '@/src/constants/unitTypes';
import { ALL_CARDS } from '@/src/constants/cardTypes';
import EventCard from '@/src/components/EventCard';
import { COLORS, FONTS, SPACING, S } from '@/src/constants/theme';

type Phase = 'drawing' | 'choosing' | 'resolving' | 'done';

export default function EventScreen() {
  const router = useRouter();
  const { firebaseUser } = useAuth();
  const { activeRun, currentFloor, draftedUnits, setDraftedUnits } = useRun();

  const [phase, setPhase] = useState<Phase>('drawing');
  const [event, setEvent] = useState<EventDefinition | null>(null);
  const [eventId, setEventId] = useState<string>('');
  const [result, setResult] = useState<EventOutcomeResult | null>(null);
  const [choosing, setChoosing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (!firebaseUser || !activeRun) return;
      try {
        const eventDef = getRandomEvent(currentFloor);
        setEvent(eventDef);
        const eventData = generateEventForFloor(currentFloor, activeRun.runId, firebaseUser.uid);
        const id = await createEvent({ ...eventData, title: eventDef.title, description: eventDef.description, eventType: eventDef.eventType });
        setEventId(id);
      } catch {
        // Use a fallback event
        setEvent(getRandomEvent(currentFloor));
      }
      setPhase('choosing');
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const handleChoice = useCallback(async (choice: EventChoice) => {
    if (!firebaseUser || !activeRun || choosing) return;
    setChoosing(true);
    setPhase('resolving');

    try {
      const resources = await getResources(firebaseUser.uid);
      const currentShards = resources?.shards ?? 0;
      const outcome = resolveEventChoice(choice, currentShards);
      setResult(outcome);

      // Apply effects
      if (outcome.shardsChange !== 0) {
        const newShards = Math.max(0, currentShards + outcome.shardsChange);
        await updateResources(firebaseUser.uid, { shards: newShards });
      }
      if (outcome.potionGained > 0) {
        await updateResources(firebaseUser.uid, {
          potions: (resources?.potions ?? 0) + outcome.potionGained,
        });
      }
      if (outcome.healAmount > 0) {
        // Apply healing to all drafted units (local only — sync at floor end)
        setDraftedUnits(draftedUnits.map((u) => ({
          ...u,
          health: Math.min(u.maxHealth, u.health + outcome.healAmount),
        })));
      }
      if (outcome.damageAmount > 0) {
        setDraftedUnits(draftedUnits.map((u) => ({
          ...u,
          health: Math.max(0, u.health - outcome.damageAmount),
        })));
      }
      if (outcome.newCard && activeRun) {
        const existingCards = await getRunCards(activeRun.runId);
        const existingNames = existingCards.map((c) => c.name);
        const newCardDef = ALL_CARDS.find((c) => !existingNames.includes(c.name)) ?? ALL_CARDS[0];
        await addCard(firebaseUser.uid, activeRun.runId, newCardDef, 'fog_clearing');
      }
      if (outcome.newUnit && activeRun) {
        const aliveNames = draftedUnits.map((u) => u.name);
        const available = ALL_UNIT_NAMES.filter((n) => !aliveNames.includes(n));
        const pick = available.length > 0
          ? available[Math.floor(Math.random() * available.length)]
          : ALL_UNIT_NAMES[Math.floor(Math.random() * ALL_UNIT_NAMES.length)];
        const def = UNIT_DEFINITIONS[pick as UnitName];
        const unitId = await draftUnit(firebaseUser.uid, activeRun.runId, pick as UnitName);
        setDraftedUnits([...draftedUnits, {
          unitId,
          runId: activeRun.runId,
          userId: firebaseUser.uid,
          name: def.name,
          class: def.class,
          health: def.baseHealth,
          maxHealth: def.maxHealth,
          attackPower: def.baseAttackPower,
          status: 'alive',
          portraitUrl: '',
          recruitedAt: null as any,
        }]);
      }

      // Log event resolution
      if (eventId) {
        await resolveEvent(
          eventId,
          choice.label,
          outcome.immediateOutcome,
          outcome.hiddenOutcome
        );
      }

      setPhase('done');
    } catch (e) {
      Alert.alert('Error', 'Failed to resolve event choice.');
      setPhase('choosing');
    } finally {
      setChoosing(false);
    }
  }, [firebaseUser, activeRun, choosing, eventId, draftedUnits]);

  const handleContinue = () => {
    router.push('/run/floor');
  };

  return (
    <SafeAreaView style={S.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.floorLabel}>FLOOR {currentFloor}</Text>
        <Text style={styles.title}>EVENT CARD</Text>
        <Text style={styles.subtitle}>Before you descend, fate intervenes...</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {phase === 'drawing' && (
          <View style={[S.flex1, S.centered, { paddingTop: 80 }]}>
            <Text style={styles.drawingText}>🌀 Drawing from the Veil...</Text>
            <ActivityIndicator color={COLORS.accent} style={{ marginTop: SPACING.lg }} />
          </View>
        )}

        {(phase === 'choosing' || phase === 'resolving') && event && (
          <EventCard
            event={event}
            onChoose={handleChoice}
            disabled={phase === 'resolving'}
          />
        )}

        {phase === 'done' && result && event && (
          <View style={styles.resultCard}>
            <Text style={styles.resultTitle}>⁂ Fate Decided ⁂</Text>
            <Text style={styles.resultEventName}>{event.title}</Text>
            <View style={styles.separator} />
            <Text style={styles.resultLabel}>IMMEDIATE OUTCOME</Text>
            <Text style={styles.resultText}>{result.immediateOutcome}</Text>
            {result.hiddenOutcome ? (
              <>
                <View style={styles.separator} />
                <Text style={[styles.resultLabel, { color: COLORS.dangerLight }]}>
                  HIDDEN CONSEQUENCE
                </Text>
                <Text style={styles.resultText}>{result.hiddenOutcome}</Text>
              </>
            ) : null}
            {result.healAmount > 0 && (
              <Text style={styles.effectTag}>💚 +{result.healAmount} HP to all Remnants</Text>
            )}
            {result.damageAmount > 0 && (
              <Text style={[styles.effectTag, { color: COLORS.dangerLight }]}>
                ⚠️ -{result.damageAmount} HP to all Remnants
              </Text>
            )}
            {result.shardsChange !== 0 && (
              <Text style={[styles.effectTag, { color: result.shardsChange > 0 ? COLORS.gold : COLORS.dangerLight }]}>
                💎 {result.shardsChange > 0 ? '+' : ''}{result.shardsChange} Shards
              </Text>
            )}
            {result.newCard && (
              <Text style={styles.effectTag}>🃏 New card added to your deck</Text>
            )}
            {result.newUnit && (
              <Text style={styles.effectTag}>⚔️ A new Remnant joins your squad</Text>
            )}

            <View style={styles.separator} />

            <View style={styles.continueBtn}>
              <Text style={styles.continueText} onPress={handleContinue}>
                ▼ DESCEND TO FLOOR {currentFloor}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  floorLabel: {
    fontFamily: FONTS.mono,
    color: COLORS.accentGlow,
    fontSize: 10,
    letterSpacing: 2,
  },
  title: {
    fontFamily: FONTS.display,
    color: COLORS.gold,
    fontSize: 18,
    letterSpacing: 2,
  },
  subtitle: {
    fontFamily: FONTS.body,
    color: COLORS.textMuted,
    fontSize: 13,
    fontStyle: 'italic',
    marginTop: 2,
  },
  scroll: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  drawingText: {
    fontFamily: FONTS.display,
    color: COLORS.accentGlow,
    fontSize: 16,
    letterSpacing: 2,
  },
  resultCard: {
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: SPACING.lg,
  },
  resultTitle: {
    fontFamily: FONTS.display,
    color: COLORS.gold,
    fontSize: 14,
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  resultEventName: {
    fontFamily: FONTS.body,
    color: COLORS.textMuted,
    fontSize: 13,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
  },
  resultLabel: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 10,
    letterSpacing: 2,
    marginBottom: SPACING.xs,
  },
  resultText: {
    fontFamily: FONTS.body,
    color: COLORS.text,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: SPACING.sm,
  },
  effectTag: {
    fontFamily: FONTS.mono,
    color: COLORS.successLight,
    fontSize: 12,
    marginTop: 4,
  },
  continueBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: 8,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  continueText: {
    fontFamily: FONTS.display,
    color: COLORS.text,
    fontSize: 13,
    letterSpacing: 1,
  },
});

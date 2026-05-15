import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { CombatCard } from '../types';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import { getCardDefinition } from '../constants/cardTypes';

interface Props {
  card: CombatCard;
  currentMana: number;
  isSelected?: boolean;
  onPress?: () => void;
  disabled?: boolean;
}

const TYPE_COLORS: Record<string, string> = {
  attack: COLORS.dangerLight,
  defense: '#3a7aba',
  support: COLORS.successLight,
  curse: COLORS.accentGlow,
};

const AbilityCard: React.FC<Props> = ({
  card,
  currentMana,
  isSelected = false,
  onPress,
  disabled = false,
}) => {
  const def = getCardDefinition(card.name);
  const canAfford = currentMana >= card.manaCost;
  const isDisabled = disabled || !canAfford;
  const typeColor = TYPE_COLORS[card.type] ?? COLORS.text;
  const icon = def?.icon ?? '🃏';

  return (
    <TouchableOpacity
      style={[
        styles.card,
        { borderColor: isSelected ? COLORS.gold : typeColor + '66' },
        isSelected && styles.selectedCard,
        isDisabled && styles.disabledCard,
      ]}
      onPress={onPress}
      disabled={isDisabled && !isSelected}
      activeOpacity={0.8}
    >
      {/* Mana cost */}
      <View style={[styles.manaCost, { backgroundColor: canAfford ? COLORS.mana : COLORS.surface }]}>
        <Text style={styles.manaText}>{card.manaCost}</Text>
      </View>

      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.name} numberOfLines={1}>{card.name}</Text>

      <View style={[styles.typeBadge, { backgroundColor: typeColor + '22' }]}>
        <Text style={[styles.type, { color: typeColor }]}>{card.type.toUpperCase()}</Text>
      </View>

      <Text style={styles.effect} numberOfLines={2}>{card.effect.replace(/_/g, ' ')}</Text>

      {!canAfford && (
        <View style={styles.noManaOverlay}>
          <Text style={styles.noManaText}>NO MANA</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.cardBg,
    borderWidth: 1.5,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    width: 82,
    alignItems: 'center',
    position: 'relative',
    minHeight: 110,
  },
  selectedCard: {
    backgroundColor: 'rgba(201,168,76,0.1)',
    borderColor: COLORS.gold,
  },
  disabledCard: { opacity: 0.6 },
  manaCost: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  manaText: {
    fontFamily: FONTS.mono,
    color: COLORS.manaLight,
    fontSize: 10,
    fontWeight: '700',
  },
  icon: { fontSize: 22, marginTop: 4, marginBottom: 4 },
  name: {
    fontFamily: FONTS.display,
    color: COLORS.text,
    fontSize: 9,
    textAlign: 'center',
    marginBottom: 4,
  },
  typeBadge: {
    borderRadius: RADIUS.sm,
    paddingHorizontal: 4,
    paddingVertical: 1,
    marginBottom: 4,
  },
  type: {
    fontFamily: FONTS.mono,
    fontSize: 7,
    letterSpacing: 0.5,
  },
  effect: {
    fontFamily: FONTS.body,
    color: COLORS.textMuted,
    fontSize: 9,
    textAlign: 'center',
    lineHeight: 12,
  },
  noManaOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noManaText: {
    fontFamily: FONTS.mono,
    color: COLORS.danger,
    fontSize: 9,
    letterSpacing: 1,
  },
});

export default AbilityCard;

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Perk } from '../types';
import { COLORS, FONTS, SPACING, RADIUS, RARITY_COLORS } from '../constants/theme';

interface Props {
  perk: Perk | { name: string; effect: string; rarity: 'common' | 'rare' | 'cursed'; icon?: string; description?: string };
  onPress?: () => void;
  selected?: boolean;
}

const PerkCard: React.FC<Props> = ({ perk, onPress, selected = false }) => {
  const rarityColor = RARITY_COLORS[perk.rarity];
  const icon = 'icon' in perk && perk.icon ? perk.icon : '✦';
  const desc = 'description' in perk ? perk.description : perk.effect;

  return (
    <TouchableOpacity
      style={[
        styles.card,
        { borderColor: selected ? COLORS.gold : rarityColor },
        selected && styles.selectedCard,
      ]}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.85}
    >
      <View style={styles.header}>
        <Text style={styles.icon}>{icon}</Text>
        <View style={styles.titleBlock}>
          <Text style={styles.name}>{perk.name}</Text>
          <View style={[styles.rarityBadge, { backgroundColor: rarityColor + '22' }]}>
            <Text style={[styles.rarity, { color: rarityColor }]}>
              {perk.rarity.toUpperCase()}
            </Text>
          </View>
        </View>
      </View>
      <Text style={styles.desc}>{desc}</Text>
      {selected && <Text style={styles.selectedLabel}>✓ SELECTED</Text>}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.cardBg,
    borderWidth: 1.5,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  selectedCard: {
    backgroundColor: 'rgba(201,168,76,0.08)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  icon: { fontSize: 22, marginRight: SPACING.sm },
  titleBlock: { flex: 1 },
  name: {
    fontFamily: FONTS.display,
    color: COLORS.text,
    fontSize: 13,
  },
  rarityBadge: {
    alignSelf: 'flex-start',
    borderRadius: RADIUS.sm,
    paddingHorizontal: 6,
    paddingVertical: 1,
    marginTop: 2,
  },
  rarity: {
    fontFamily: FONTS.mono,
    fontSize: 9,
    letterSpacing: 1,
  },
  desc: {
    fontFamily: FONTS.body,
    color: COLORS.textMuted,
    fontSize: 13,
    lineHeight: 18,
  },
  selectedLabel: {
    fontFamily: FONTS.mono,
    color: COLORS.gold,
    fontSize: 10,
    marginTop: SPACING.xs,
    textAlign: 'right',
  },
});

export default PerkCard;

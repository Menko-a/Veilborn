import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { CombatUnit } from '../types';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import { UNIT_DEFINITIONS, UnitName } from '../constants/unitTypes';

interface Props {
  unit: CombatUnit;
  isSelected?: boolean;
  isTarget?: boolean;
  onPress?: () => void;
  compact?: boolean;
}

const UnitCard: React.FC<Props> = ({
  unit,
  isSelected = false,
  isTarget = false,
  onPress,
  compact = false,
}) => {
  const def = UNIT_DEFINITIONS[unit.name as UnitName];
  const hpPercent = Math.max(0, unit.health / unit.maxHealth);
  const isFallen = unit.status === 'fallen';

  const borderColor = isFallen
    ? COLORS.textMuted
    : isSelected
      ? COLORS.gold
      : isTarget
        ? COLORS.accentGlow
        : COLORS.border;

  if (compact) {
    return (
      <TouchableOpacity
        style={[styles.compactCard, { borderColor, opacity: isFallen ? 0.4 : 1 }]}
        onPress={onPress}
        disabled={!onPress || isFallen}
      >
        <Text style={styles.icon}>{def?.icon ?? '⚔️'}</Text>
        <Text style={styles.compactName} numberOfLines={1}>
          {unit.name}
        </Text>
        <View style={styles.hpBarContainer}>
          <View style={[styles.hpBar, { width: `${hpPercent * 100}%` as any }]} />
        </View>
        <Text style={styles.hpText}>
          {unit.health}/{unit.maxHealth}
        </Text>
        {unit.statusEffects.map((e) => (
          <Text key={e} style={styles.statusBadge}>
            {e === 'shielded' ? '🛡' : e === 'empowered' ? '⚡' : e === 'invisible' ? '👁' : '🔥'}
          </Text>
        ))}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.card, { borderColor, opacity: isFallen ? 0.4 : 1 }]}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.85}
    >
      <View style={styles.header}>
        <Text style={styles.icon}>{def?.icon ?? '⚔️'}</Text>
        <View style={styles.headerText}>
          <Text style={styles.name}>{unit.name}</Text>
          <Text style={styles.classLabel}>{unit.class}</Text>
        </View>
        {isFallen && <Text style={styles.fallenBadge}>FALLEN</Text>}
      </View>

      {/* HP Bar */}
      <View style={styles.hpBarContainer}>
        <View
          style={[
            styles.hpBar,
            { width: `${hpPercent * 100}%` as any },
            hpPercent < 0.3 && { backgroundColor: COLORS.dangerLight },
          ]}
        />
      </View>
      <View style={styles.hpRow}>
        <Text style={styles.hpLabel}>HP</Text>
        <Text style={styles.hpText}>
          {unit.health} / {unit.maxHealth}
        </Text>
      </View>

      {/* Status effects */}
      {unit.statusEffects.length > 0 && (
        <View style={styles.effectsRow}>
          {unit.statusEffects.map((e) => (
            <Text key={e} style={styles.effectBadge}>
              {e === 'shielded' ? '🛡 Shielded' : e === 'empowered' ? '⚡ Empowered' : e === 'invisible' ? '👁 Hidden' : '🔥 Burning'}
            </Text>
          ))}
        </View>
      )}

      {isSelected && (
        <View style={styles.selectedOverlay}>
          <Text style={styles.selectedLabel}>SELECTED</Text>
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
    minWidth: 110,
    position: 'relative',
  },
  compactCard: {
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    padding: SPACING.xs,
    alignItems: 'center',
    minWidth: 70,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  headerText: {
    flex: 1,
    marginLeft: SPACING.xs,
  },
  icon: { fontSize: 22 },
  name: {
    fontFamily: FONTS.display,
    color: COLORS.text,
    fontSize: 11,
  },
  classLabel: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 10,
  },
  compactName: {
    fontFamily: FONTS.mono,
    color: COLORS.text,
    fontSize: 9,
    marginTop: 2,
  },
  hpBarContainer: {
    height: 6,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.round,
    overflow: 'hidden',
    marginVertical: 4,
  },
  hpBar: {
    height: '100%',
    backgroundColor: COLORS.healthRed,
    borderRadius: RADIUS.round,
  },
  hpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  hpLabel: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 9,
  },
  hpText: {
    fontFamily: FONTS.mono,
    color: COLORS.text,
    fontSize: 9,
  },
  fallenBadge: {
    fontFamily: FONTS.mono,
    color: COLORS.danger,
    fontSize: 9,
  },
  effectsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 2,
    marginTop: 2,
  },
  effectBadge: {
    fontSize: 9,
    color: COLORS.accentGlow,
    fontFamily: FONTS.mono,
  },
  statusBadge: { fontSize: 10 },
  selectedOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: RADIUS.md,
    borderWidth: 2,
    borderColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(201,168,76,0.1)',
  },
  selectedLabel: {
    fontFamily: FONTS.mono,
    color: COLORS.gold,
    fontSize: 10,
  },
});

export default UnitCard;

// Suppress unused import warning
const _unused = { COLORS };

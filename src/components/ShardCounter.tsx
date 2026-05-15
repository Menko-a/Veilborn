import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';

interface Props {
  shards: number;
  size?: 'sm' | 'md' | 'lg';
}

const ShardCounter: React.FC<Props> = ({ shards, size = 'md' }) => {
  const fontSize = size === 'sm' ? 12 : size === 'lg' ? 20 : 15;
  const iconSize = size === 'sm' ? 12 : size === 'lg' ? 22 : 16;

  return (
    <View style={styles.container}>
      <Text style={[styles.icon, { fontSize: iconSize }]}>💎</Text>
      <Text style={[styles.value, { fontSize }]}>{shards.toLocaleString()}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: RADIUS.round,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    gap: 4,
  },
  icon: {
    fontSize: 16,
  },
  value: {
    fontFamily: FONTS.mono,
    color: COLORS.gold,
    fontSize: 15,
    fontWeight: '700',
  },
});

export default ShardCounter;

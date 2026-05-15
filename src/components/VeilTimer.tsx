import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import { formatTimer } from '../utils/formatTimestamp';

interface Props {
  seconds: number;
  maxSeconds: number;
  danger?: boolean;
}

const VeilTimer: React.FC<Props> = ({ seconds, maxSeconds, danger }) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const isDanger = danger || seconds <= 20;
  const percent = Math.max(0, seconds / maxSeconds);

  useEffect(() => {
    if (isDanger) {
      const anim = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.08, duration: 500, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        ])
      );
      anim.start();
      return () => anim.stop();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isDanger, pulseAnim]);

  const barColor = isDanger ? COLORS.danger : percent > 0.5 ? COLORS.accent : COLORS.gold;

  return (
    <Animated.View style={[styles.container, { transform: [{ scale: pulseAnim }] }]}>
      <View style={styles.header}>
        <Text style={styles.label}>🌫️ VEIL TIMER</Text>
        <Text style={[styles.time, isDanger && styles.timeRed]}>{formatTimer(seconds)}</Text>
      </View>
      <View style={styles.barBg}>
        <View style={[styles.bar, { width: `${percent * 100}%` as any, backgroundColor: barColor }]} />
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  label: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 10,
    letterSpacing: 1,
  },
  time: {
    fontFamily: FONTS.mono,
    color: COLORS.text,
    fontSize: 16,
  },
  timeRed: {
    color: COLORS.dangerLight,
  },
  barBg: {
    height: 6,
    backgroundColor: COLORS.veil,
    borderRadius: RADIUS.round,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: RADIUS.round,
  },
});

export default VeilTimer;

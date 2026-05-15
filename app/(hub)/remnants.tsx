import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import useAuth from '@/src/hooks/useAuth';
import useRun from '@/src/hooks/useRun';
import { getRunUnits } from '@/src/services/unitService';
import { getUserRuns } from '@/src/services/runService';
import { Unit } from '@/src/types';
import { UNIT_DEFINITIONS, UnitName } from '@/src/constants/unitTypes';
import { COLORS, FONTS, SPACING, RADIUS, S } from '@/src/constants/theme';

export default function RemnantsScreen() {
  const { firebaseUser } = useAuth();
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!firebaseUser) return;
      try {
        const runs = await getUserRuns(firebaseUser.uid);
        if (runs.length > 0) {
          const lastRun = runs[0];
          const runUnits = await getRunUnits(lastRun.runId);
          setUnits(runUnits);
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [firebaseUser]);

  const aliveUnits = units.filter((u) => u.status === 'alive');
  const fallenUnits = units.filter((u) => u.status === 'fallen');

  return (
    <SafeAreaView style={S.safeArea}>
      <View style={styles.header}>
        <Text style={styles.title}>THE REMNANTS</Text>
        <Text style={styles.subtitle}>Echoes of your last descent</Text>
      </View>

      {loading ? (
        <View style={S.centered}>
          <ActivityIndicator color={COLORS.accent} size="large" />
        </View>
      ) : units.length === 0 ? (
        <View style={[S.flex1, S.centered]}>
          <Text style={styles.emptyIcon}>⚔️</Text>
          <Text style={styles.emptyTitle}>No Remnants Yet</Text>
          <Text style={styles.emptyText}>
            Begin a descent to draft your squad of Remnants.
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          {aliveUnits.length > 0 && (
            <>
              <Text style={styles.sectionLabel}>⚔ SURVIVED</Text>
              {aliveUnits.map((unit) => (
                <UnitDetailCard key={unit.unitId} unit={unit} />
              ))}
            </>
          )}
          {fallenUnits.length > 0 && (
            <>
              <View style={styles.separator} />
              <Text style={styles.sectionLabelFallen}>💀 FALLEN</Text>
              {fallenUnits.map((unit) => (
                <UnitDetailCard key={unit.unitId} unit={unit} />
              ))}
            </>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const UnitDetailCard = ({ unit }: { unit: Unit }) => {
  const def = UNIT_DEFINITIONS[unit.name as UnitName];
  const hpPercent = Math.max(0, unit.health / unit.maxHealth);
  const isFallen = unit.status === 'fallen';

  return (
    <View style={[styles.unitCard, isFallen && styles.unitCardFallen]}>
      <View style={styles.unitHeader}>
        <Text style={styles.unitIcon}>{def?.icon ?? '⚔️'}</Text>
        <View style={styles.unitMeta}>
          <Text style={styles.unitName}>{unit.name}</Text>
          <Text style={styles.unitClass}>{unit.class} · {isFallen ? '💀 FALLEN' : '✦ ALIVE'}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: isFallen ? COLORS.danger + '33' : COLORS.success + '33' }]}>
          <Text style={[styles.statusText, { color: isFallen ? COLORS.dangerLight : COLORS.successLight }]}>
            {isFallen ? 'FALLEN' : 'ALIVE'}
          </Text>
        </View>
      </View>

      {/* HP bar */}
      <View style={styles.hpRow}>
        <Text style={styles.hpLabel}>HP</Text>
        <View style={styles.hpBarBg}>
          <View style={[styles.hpBar, { width: `${hpPercent * 100}%` as any }, isFallen && { backgroundColor: COLORS.textMuted }]} />
        </View>
        <Text style={styles.hpText}>{unit.health}/{unit.maxHealth}</Text>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>ATTACK</Text>
          <Text style={styles.statValue}>{unit.attackPower}</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>ROLE</Text>
          <Text style={styles.statValue}>{def?.specialty ?? '—'}</Text>
        </View>
      </View>

      {def && (
        <Text style={styles.unitDesc}>{def.description}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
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
  sectionLabel: {
    fontFamily: FONTS.mono,
    color: COLORS.text,
    fontSize: 11,
    letterSpacing: 2,
    marginBottom: SPACING.md,
  },
  sectionLabelFallen: {
    fontFamily: FONTS.mono,
    color: COLORS.danger,
    fontSize: 11,
    letterSpacing: 2,
    marginBottom: SPACING.md,
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.lg,
  },
  unitCard: {
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  unitCardFallen: {
    opacity: 0.6,
    borderColor: COLORS.danger + '44',
  },
  unitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  unitIcon: { fontSize: 28, marginRight: SPACING.md },
  unitMeta: { flex: 1 },
  unitName: {
    fontFamily: FONTS.display,
    color: COLORS.text,
    fontSize: 14,
  },
  unitClass: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 2,
  },
  statusBadge: {
    borderRadius: RADIUS.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  statusText: {
    fontFamily: FONTS.mono,
    fontSize: 9,
    letterSpacing: 1,
  },
  hpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  hpLabel: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 10,
    width: 20,
  },
  hpBarBg: {
    flex: 1,
    height: 6,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.round,
    overflow: 'hidden',
  },
  hpBar: {
    height: '100%',
    backgroundColor: COLORS.dangerLight,
    borderRadius: RADIUS.round,
  },
  hpText: {
    fontFamily: FONTS.mono,
    color: COLORS.text,
    fontSize: 10,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.sm,
  },
  stat: { flex: 1 },
  statLabel: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 9,
    letterSpacing: 1,
  },
  statValue: {
    fontFamily: FONTS.mono,
    color: COLORS.gold,
    fontSize: 13,
  },
  unitDesc: {
    fontFamily: FONTS.body,
    color: COLORS.textMuted,
    fontSize: 13,
    fontStyle: 'italic',
  },
  emptyIcon: { fontSize: 48, marginBottom: SPACING.md },
  emptyTitle: {
    fontFamily: FONTS.display,
    color: COLORS.text,
    fontSize: 16,
    marginBottom: SPACING.sm,
  },
  emptyText: {
    fontFamily: FONTS.body,
    color: COLORS.textMuted,
    fontSize: 14,
    textAlign: 'center',
    maxWidth: 280,
  },
});

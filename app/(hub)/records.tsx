import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import useAuth from '@/src/hooks/useAuth';
import { getUserRuns } from '@/src/services/runService';
import { getRunTransactions } from '@/src/services/transactionService';
import { Run, Transaction } from '@/src/types';
import TransactionLog from '@/src/components/TransactionLog';
import { COLORS, FONTS, SPACING, RADIUS, S } from '@/src/constants/theme';
import { formatTimestamp } from '@/src/utils/formatTimestamp';
import { getRunRating, calculateScore } from '@/src/utils/calculateScore';

export default function RecordsScreen() {
  const { firebaseUser } = useAuth();
  const [runs, setRuns] = useState<Run[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRun, setSelectedRun] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loadingTx, setLoadingTx] = useState(false);

  useEffect(() => {
    if (!firebaseUser) return;
    getUserRuns(firebaseUser.uid)
      .then(setRuns)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [firebaseUser]);

  const toggleRun = async (runId: string) => {
    if (selectedRun === runId) {
      setSelectedRun(null);
      setTransactions([]);
      return;
    }
    setSelectedRun(runId);
    setLoadingTx(true);
    try {
      const tx = await getRunTransactions(runId, 30);
      setTransactions(tx);
    } catch {
      setTransactions([]);
    } finally {
      setLoadingTx(false);
    }
  };

  const statusColor = (s: string) =>
    s === 'escaped' ? COLORS.successLight : s === 'failed' ? COLORS.dangerLight : COLORS.gold;

  return (
    <SafeAreaView style={S.safeArea}>
      <View style={styles.header}>
        <Text style={styles.title}>RIFT RECORDS</Text>
        <Text style={styles.subtitle}>History of your descents into Aethermoor</Text>
      </View>

      {loading ? (
        <View style={[S.flex1, S.centered]}>
          <ActivityIndicator color={COLORS.accent} size="large" />
        </View>
      ) : runs.length === 0 ? (
        <View style={[S.flex1, S.centered]}>
          <Text style={styles.emptyText}>No descents recorded yet.</Text>
          <Text style={styles.emptySubtext}>Begin your first descent from the Sanctuary.</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          {runs.map((run, i) => {
            const score = calculateScore(run.totalFloorsCleared, run.hollowSlain, run.shardsEarned);
            const rating = getRunRating(score);
            const isSelected = selectedRun === run.runId;

            return (
              <TouchableOpacity
                key={run.runId}
                style={[styles.runCard, isSelected && styles.runCardSelected]}
                onPress={() => toggleRun(run.runId)}
                activeOpacity={0.85}
              >
                {/* Run header */}
                <View style={styles.runHeader}>
                  <View>
                    <Text style={styles.runNum}>DESCENT #{runs.length - i}</Text>
                    <Text style={styles.runDate}>{formatTimestamp(run.startedAt)}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: statusColor(run.status) + '22' }]}>
                    <Text style={[styles.statusText, { color: statusColor(run.status) }]}>
                      {run.status === 'escaped' ? '✓ ESCAPED' : run.status === 'failed' ? '✗ FELL' : '⏳ ACTIVE'}
                    </Text>
                  </View>
                </View>

                {/* Run stats */}
                <View style={styles.runStats}>
                  {[
                    { label: 'FLOOR', value: run.totalFloorsCleared },
                    { label: 'SLAIN', value: run.hollowSlain },
                    { label: 'SHARDS', value: run.shardsEarned },
                    { label: 'SCORE', value: score },
                  ].map((s) => (
                    <View key={s.label} style={styles.statItem}>
                      <Text style={styles.statVal}>{s.value}</Text>
                      <Text style={styles.statLbl}>{s.label}</Text>
                    </View>
                  ))}
                </View>

                <Text style={styles.rating}>{rating}</Text>

                {/* Transactions (expanded) */}
                {isSelected && (
                  <View style={styles.txSection}>
                    <View style={styles.separator} />
                    <Text style={styles.txTitle}>Transaction Log</Text>
                    {loadingTx ? (
                      <ActivityIndicator color={COLORS.accent} size="small" />
                    ) : (
                      <TransactionLog transactions={transactions} />
                    )}
                  </View>
                )}

                <Text style={styles.expandHint}>{isSelected ? '▲ COLLAPSE' : '▼ VIEW LOG'}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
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
  runCard: {
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  runCardSelected: {
    borderColor: COLORS.accent,
  },
  runHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  runNum: {
    fontFamily: FONTS.display,
    color: COLORS.text,
    fontSize: 13,
  },
  runDate: {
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
    fontSize: 10,
    letterSpacing: 1,
  },
  runStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: SPACING.sm,
  },
  statItem: { alignItems: 'center' },
  statVal: {
    fontFamily: FONTS.mono,
    color: COLORS.gold,
    fontSize: 16,
    fontWeight: '700',
  },
  statLbl: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 9,
    letterSpacing: 1,
  },
  rating: {
    fontFamily: FONTS.mono,
    color: COLORS.accentGlow,
    fontSize: 14,
    textAlign: 'center',
  },
  txSection: { marginTop: SPACING.sm },
  separator: {
    height: 1,
    backgroundColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  txTitle: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 10,
    letterSpacing: 2,
    marginBottom: SPACING.sm,
  },
  expandHint: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 9,
    textAlign: 'center',
    marginTop: SPACING.sm,
    letterSpacing: 1,
  },
  emptyText: {
    fontFamily: FONTS.display,
    color: COLORS.text,
    fontSize: 16,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  emptySubtext: {
    fontFamily: FONTS.body,
    color: COLORS.textMuted,
    fontSize: 13,
    textAlign: 'center',
  },
});

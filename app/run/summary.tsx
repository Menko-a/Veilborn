import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import useAuth from '@/src/hooks/useAuth';
import useRun from '@/src/hooks/useRun';
import { endRun, getRun } from '@/src/services/runService';
import { submitScore } from '@/src/services/leaderboardService';
import { getRunTransactions } from '@/src/services/transactionService';
import { calculateScore, getRunRating, getFloorRating } from '@/src/utils/calculateScore';
import { getCommanderTitle } from '@/src/constants/unitTypes';
import TransactionLog from '@/src/components/TransactionLog';
import { Transaction } from '@/src/types';
import { COLORS, FONTS, SPACING, RADIUS, S } from '@/src/constants/theme';

export default function SummaryScreen() {
  const router = useRouter();
  const { firebaseUser, userProfile, refreshProfile } = useAuth();
  const { activeRun, currentFloor, shards, hollowSlain, clearRun } = useRun();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [runStatus, setRunStatus] = useState<'escaped' | 'failed'>('failed');

  const floorsCleared = currentFloor - 1;
  const score = calculateScore(floorsCleared, hollowSlain, shards);
  const rating = getRunRating(score);
  const floorRating = getFloorRating(floorsCleared);
  const escaped = floorsCleared >= 10;

  useEffect(() => {
    const finalize = async () => {
      if (!firebaseUser || !activeRun) return;

      const status = escaped ? 'escaped' : 'failed';
      setRunStatus(status);

      try {
        // End the run if not already ended
        const runData = await getRun(activeRun.runId);
        if (runData?.status === 'active') {
          await endRun(activeRun.runId, status, {
            totalFloorsCleared: floorsCleared,
            shardsEarned: shards,
            hollowSlain,
          });
        }

        // Load transactions
        const txs = await getRunTransactions(activeRun.runId, 30);
        setTransactions(txs);
      } catch {}
    };
    finalize();
  }, []);

  const handleSubmitScore = useCallback(async () => {
    if (!firebaseUser || !activeRun || submitting || submitted) return;
    setSubmitting(true);
    try {
      await submitScore(
        firebaseUser.uid,
        userProfile?.username ?? firebaseUser.email ?? 'Commander',
        userProfile?.avatarUrl ?? '',
        floorsCleared,
        hollowSlain,
        score,
        activeRun.runId
      );
      await refreshProfile();
      setSubmitted(true);
    } catch {
      // ignore
    } finally {
      setSubmitting(false);
    }
  }, [firebaseUser, activeRun, submitting, submitted, floorsCleared, hollowSlain, score, userProfile]);

  useEffect(() => {
    // Auto-submit score
    handleSubmitScore();
  }, []);

  const handleReturn = () => {
    clearRun();
    router.replace('/(hub)');
  };

  return (
    <SafeAreaView style={S.safeArea}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Status banner */}
        <View style={[styles.banner, escaped ? styles.bannerEscaped : styles.bannerFailed]}>
          <Text style={styles.bannerGlyph}>{escaped ? '✦' : '💀'}</Text>
          <Text style={styles.bannerTitle}>
            {escaped ? 'ESCAPED THE RIFT' : 'FELL TO THE VEIL'}
          </Text>
          <Text style={styles.bannerSubtitle}>
            {escaped
              ? 'You led the Remnants through all 10 floors of darkness.'
              : `You reached Floor ${floorsCleared > 0 ? floorsCleared : 1} before the Veil consumed you.`}
          </Text>
        </View>

        {/* Score */}
        <View style={styles.scoreCard}>
          <Text style={styles.scoreLabel}>FINAL SCORE</Text>
          <Text style={styles.scoreValue}>{score.toLocaleString()}</Text>
          <Text style={styles.ratingStars}>{floorRating}</Text>
          <Text style={styles.ratingLabel}>{rating}</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>RUN STATISTICS</Text>
          {[
            { label: 'Floors Cleared', value: floorsCleared, icon: '🏔️' },
            { label: 'Hollow Slain', value: hollowSlain, icon: '⚔️' },
            { label: 'Shards Earned', value: shards, icon: '💎' },
            { label: 'Commander Title', value: getCommanderTitle(floorsCleared), icon: '✦' },
          ].map((stat) => (
            <View key={stat.label} style={styles.statRow}>
              <Text style={styles.statIcon}>{stat.icon}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
              <Text style={styles.statValue}>{typeof stat.value === 'number' ? stat.value.toLocaleString() : stat.value}</Text>
            </View>
          ))}
        </View>

        {/* Score submission */}
        <View style={styles.leaderboardCard}>
          {submitting ? (
            <View style={[S.row, { gap: SPACING.sm }]}>
              <ActivityIndicator color={COLORS.gold} size="small" />
              <Text style={styles.submittingText}>Submitting to Leaderboard...</Text>
            </View>
          ) : submitted ? (
            <Text style={styles.submittedText}>✦ Score submitted to Leaderboard</Text>
          ) : (
            <TouchableOpacity style={styles.submitBtn} onPress={handleSubmitScore}>
              <Text style={styles.submitBtnText}>SUBMIT SCORE</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Transaction log */}
        {transactions.length > 0 && (
          <View style={styles.txCard}>
            <Text style={styles.txTitle}>TRANSACTION LOG</Text>
            <TransactionLog transactions={transactions} />
          </View>
        )}

        {/* Lore */}
        <View style={styles.loreBlock}>
          <Text style={styles.loreText}>
            {escaped
              ? '"The Veil retreats. Your legend is written in the annals of Aethermoor."'
              : '"Each fall leaves an echo. The Veil remembers. So does the Commander."'}
          </Text>
        </View>

        {/* Return button */}
        <TouchableOpacity style={styles.returnBtn} onPress={handleReturn}>
          <Text style={styles.returnBtnText}>⚑ RETURN TO THE SANCTUARY</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  banner: {
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.md,
    borderWidth: 1,
  },
  bannerEscaped: {
    backgroundColor: COLORS.success + '22',
    borderColor: COLORS.successLight,
  },
  bannerFailed: {
    backgroundColor: COLORS.danger + '22',
    borderColor: COLORS.dangerLight,
  },
  bannerGlyph: { fontSize: 44, marginBottom: SPACING.sm },
  bannerTitle: {
    fontFamily: FONTS.display,
    color: COLORS.text,
    fontSize: 20,
    letterSpacing: 3,
    textAlign: 'center',
  },
  bannerSubtitle: {
    fontFamily: FONTS.body,
    color: COLORS.textMuted,
    fontSize: 13,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: SPACING.sm,
    lineHeight: 18,
  },
  scoreCard: {
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  scoreLabel: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 10,
    letterSpacing: 2,
    marginBottom: SPACING.xs,
  },
  scoreValue: {
    fontFamily: FONTS.mono,
    color: COLORS.gold,
    fontSize: 40,
    fontWeight: '700',
    letterSpacing: 2,
  },
  ratingStars: {
    fontSize: 20,
    marginTop: SPACING.xs,
  },
  ratingLabel: {
    fontFamily: FONTS.display,
    color: COLORS.accentGlow,
    fontSize: 13,
    letterSpacing: 2,
    marginTop: 4,
  },
  statsCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  statsTitle: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 10,
    letterSpacing: 2,
    marginBottom: SPACING.md,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  statIcon: { fontSize: 16, width: 28 },
  statLabel: {
    fontFamily: FONTS.body,
    color: COLORS.text,
    fontSize: 14,
    flex: 1,
  },
  statValue: {
    fontFamily: FONTS.mono,
    color: COLORS.gold,
    fontSize: 14,
  },
  leaderboardCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  submittingText: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 12,
  },
  submittedText: {
    fontFamily: FONTS.mono,
    color: COLORS.gold,
    fontSize: 12,
    letterSpacing: 1,
  },
  submitBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
  },
  submitBtnText: {
    fontFamily: FONTS.display,
    color: COLORS.text,
    fontSize: 12,
    letterSpacing: 1,
  },
  txCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  txTitle: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 10,
    letterSpacing: 2,
    marginBottom: SPACING.md,
  },
  loreBlock: {
    padding: SPACING.md,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  loreText: {
    fontFamily: FONTS.body,
    color: COLORS.textMuted,
    fontSize: 14,
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 20,
  },
  returnBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  returnBtnText: {
    fontFamily: FONTS.display,
    color: COLORS.background,
    fontSize: 13,
    letterSpacing: 2,
  },
});

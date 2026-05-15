import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import useAuth from '@/src/hooks/useAuth';
import useLeaderboard from '@/src/hooks/useLeaderboard';
import { LeaderboardEntry } from '@/src/types';
import { COLORS, FONTS, SPACING, RADIUS, S } from '@/src/constants/theme';
import { formatShortDate } from '@/src/utils/formatTimestamp';

export default function LeaderboardScreen() {
  const { firebaseUser } = useAuth();
  const { entries, loading } = useLeaderboard(50);

  const renderItem = ({
    item,
    index,
  }: {
    item: LeaderboardEntry;
    index: number;
  }) => {
    const isMe = item.userId === firebaseUser?.uid;
    const rank = index + 1;
    const rankIcon = rank === 1 ? '👑' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`;

    return (
      <View style={[styles.row, isMe && styles.rowMe]}>
        <Text style={[styles.rank, rank <= 3 && styles.rankTop]}>{rankIcon}</Text>

        {item.avatarUrl ? (
          <Image source={{ uri: item.avatarUrl }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={{ fontSize: 14 }}>👤</Text>
          </View>
        )}

        <View style={styles.info}>
          <Text style={styles.username} numberOfLines={1}>
            {item.username}
            {isMe ? '  (you)' : ''}
          </Text>
          <Text style={styles.detail}>
            Floor {item.bestFloor} · {item.totalHollowSlain} slain
          </Text>
        </View>

        <View style={styles.scoreBlock}>
          <Text style={styles.score}>{item.score.toLocaleString()}</Text>
          <Text style={styles.scoreLabel}>SCORE</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={S.safeArea}>
      <View style={styles.header}>
        <Text style={styles.title}>⚔ LEADERBOARD</Text>
        <Text style={styles.subtitle}>Top 50 Commanders of Aethermoor</Text>
        <Text style={styles.realtimeTag}>● LIVE</Text>
      </View>

      {loading ? (
        <View style={[S.flex1, S.centered]}>
          <ActivityIndicator color={COLORS.accent} size="large" />
        </View>
      ) : entries.length === 0 ? (
        <View style={[S.flex1, S.centered]}>
          <Text style={styles.emptyText}>No commanders have been ranked yet.</Text>
          <Text style={styles.emptySubtext}>Complete a descent to claim your rank.</Text>
        </View>
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(item) => item.entryId ?? item.userId}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          showsVerticalScrollIndicator={false}
        />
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
  realtimeTag: {
    fontFamily: FONTS.mono,
    color: COLORS.successLight,
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 4,
  },
  list: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  rowMe: {
    borderWidth: 1,
    borderColor: COLORS.accentGlow,
    backgroundColor: COLORS.veil,
  },
  rank: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 13,
    width: 32,
    textAlign: 'center',
  },
  rankTop: { fontSize: 18 },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  avatarPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.veil,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1 },
  username: {
    fontFamily: FONTS.display,
    color: COLORS.text,
    fontSize: 13,
  },
  detail: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 1,
  },
  scoreBlock: { alignItems: 'flex-end' },
  score: {
    fontFamily: FONTS.mono,
    color: COLORS.gold,
    fontSize: 16,
    fontWeight: '700',
  },
  scoreLabel: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 9,
    letterSpacing: 1,
  },
  separator: { height: SPACING.xs },
  emptyText: {
    fontFamily: FONTS.display,
    color: COLORS.text,
    fontSize: 15,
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

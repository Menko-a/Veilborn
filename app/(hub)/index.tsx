import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import useAuth from '@/src/hooks/useAuth';
import useRun from '@/src/hooks/useRun';
import { createRun } from '@/src/services/runService';
import { updateUserProfile } from '@/src/services/authService';
import { getCommanderTitle } from '@/src/constants/unitTypes';
import { COLORS, FONTS, SPACING, RADIUS, S } from '@/src/constants/theme';

export default function SanctuaryScreen() {
  const router = useRouter();
  const { firebaseUser, userProfile, refreshProfile } = useAuth();
  const { setActiveRun, clearRun } = useRun();
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    void refreshProfile();
  }, []);

  const handleBeginDescent = async () => {
    if (!firebaseUser) return;
    setStarting(true);
    try {
      clearRun();
      const runId = await createRun(firebaseUser.uid);
      // Update user's total descents
      await updateUserProfile(firebaseUser.uid, {
        totalDescents: (userProfile?.totalDescents ?? 0) + 1,
      });
      setActiveRun({
        runId,
        userId: firebaseUser.uid,
        status: 'active',
        currentFloor: 1,
        totalFloorsCleared: 0,
        shardsEarned: 0,
        hollowSlain: 0,
        startedAt: null as any,
        endedAt: null,
      });
      router.push('/run/draft');
    } catch (e) {
      Alert.alert('Error', 'Failed to begin descent. Check your connection.');
    } finally {
      setStarting(false);
    }
  };

  const commanderTitle = userProfile
    ? getCommanderTitle(userProfile.bestFloor)
    : 'Veil Initiate';

  return (
    <SafeAreaView style={S.safeArea}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.profileBtn} onPress={() => router.push('/(hub)/profile')}>
            {userProfile?.avatarUrl ? (
              <Image source={{ uri: userProfile.avatarUrl }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={{ fontSize: 22 }}>👤</Text>
              </View>
            )}
          </TouchableOpacity>
          <View style={styles.commanderInfo}>
            <Text style={styles.commanderTitle}>{commanderTitle}</Text>
            <Text style={styles.commanderName}>
              {userProfile?.username ?? firebaseUser?.email ?? 'Commander'}
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsGrid}>
          {[
            { label: 'DESCENTS', value: userProfile?.totalDescents ?? 0, icon: '⚔️' },
            { label: 'BEST FLOOR', value: userProfile?.bestFloor ?? 0, icon: '🏔️' },
            { label: 'SHARDS EARNED', value: userProfile?.totalShardsEarned ?? 0, icon: '💎' },
            { label: 'META PERKS', value: userProfile?.unlockedPerks?.length ?? 0, icon: '✦' },
          ].map((stat) => (
            <View key={stat.label} style={styles.statCard}>
              <Text style={styles.statIcon}>{stat.icon}</Text>
              <Text style={styles.statValue}>{stat.value.toLocaleString()}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Lore card */}
        <View style={styles.loreCard}>
          <Text style={styles.loreTitle}>⁂ The Veil Spreads ⁂</Text>
          <Text style={styles.loreText}>
            Aethermoor grows darker with each passing cycle. The Hollow multiply in the Rifts below.
            Only a Veilborn Commander can lead the Remnants into the depths and return with their
            sanity intact.
          </Text>
        </View>

        {/* BEGIN DESCENT */}
        <TouchableOpacity
          style={[styles.descentBtn, starting && styles.btnDisabled]}
          onPress={handleBeginDescent}
          disabled={starting}
          activeOpacity={0.85}
        >
          {starting ? (
            <ActivityIndicator color={COLORS.background} size="small" />
          ) : (
            <>
              <Text style={styles.descentBtnGlyph}>⬡</Text>
              <Text style={styles.descentBtnText}>BEGIN DESCENT</Text>
              <Text style={styles.descentBtnSub}>Enter the Rift</Text>
            </>
          )}
        </TouchableOpacity>

        <Text style={styles.warningText}>
          ⚠ PERMADEATH ACTIVE — Each descent is unique
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  profileBtn: { marginRight: SPACING.md },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: COLORS.gold,
  },
  avatarPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.veil,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  commanderInfo: { flex: 1 },
  commanderTitle: {
    fontFamily: FONTS.mono,
    color: COLORS.accentGlow,
    fontSize: 10,
    letterSpacing: 2,
    marginBottom: 2,
  },
  commanderName: {
    fontFamily: FONTS.display,
    color: COLORS.text,
    fontSize: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
  },
  statIcon: { fontSize: 22, marginBottom: 4 },
  statValue: {
    fontFamily: FONTS.mono,
    color: COLORS.gold,
    fontSize: 20,
    fontWeight: '700',
  },
  statLabel: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 9,
    letterSpacing: 1,
    marginTop: 2,
  },
  loreCard: {
    backgroundColor: COLORS.veil,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.xl,
  },
  loreTitle: {
    fontFamily: FONTS.display,
    color: COLORS.accentGlow,
    fontSize: 12,
    letterSpacing: 1,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  loreText: {
    fontFamily: FONTS.body,
    color: COLORS.textMuted,
    fontSize: 14,
    lineHeight: 20,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  descentBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.goldDim,
  },
  btnDisabled: { opacity: 0.6 },
  descentBtnGlyph: {
    fontSize: 28,
    marginBottom: SPACING.xs,
  },
  descentBtnText: {
    fontFamily: FONTS.display,
    color: COLORS.background,
    fontSize: 20,
    letterSpacing: 3,
  },
  descentBtnSub: {
    fontFamily: FONTS.body,
    color: COLORS.background,
    fontSize: 13,
    fontStyle: 'italic',
    marginTop: 2,
    opacity: 0.7,
  },
  warningText: {
    fontFamily: FONTS.mono,
    color: COLORS.danger,
    fontSize: 10,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
});

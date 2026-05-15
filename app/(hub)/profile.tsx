import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import useAuth from '@/src/hooks/useAuth';
import useResources from '@/src/hooks/useResources';
import { logoutUser, updateUserProfile } from '@/src/services/authService';
import { uploadAvatar } from '@/src/services/storageService';
import { getCommanderTitle } from '@/src/constants/unitTypes';
import AvatarUploader from '@/src/components/AvatarUploader';
import ShardCounter from '@/src/components/ShardCounter';
import { COLORS, FONTS, SPACING, RADIUS, S } from '@/src/constants/theme';

export default function ProfileScreen() {
  const router = useRouter();
  const { firebaseUser, userProfile, refreshProfile } = useAuth();
  const { resources } = useResources(firebaseUser?.uid ?? null);
  const [uploading, setUploading] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleAvatarSelected = async (localUri: string) => {
    if (!firebaseUser) return;
    setUploading(true);
    try {
      const url = await uploadAvatar(firebaseUser.uid, localUri);
      await updateUserProfile(firebaseUser.uid, { avatarUrl: url });
      await refreshProfile();
      Alert.alert('Commander Portrait Updated', 'Your portrait has been bound to the Veil.');
    } catch {
      Alert.alert('Upload Failed', 'Could not upload avatar. Try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert('Leave the Rift?', 'Your progress is saved. Return anytime.', [
      { text: 'Stay', style: 'cancel' },
      {
        text: 'Depart',
        onPress: async () => {
          setLoggingOut(true);
          try {
            await logoutUser();
            router.replace('/auth/login');
          } catch {
            setLoggingOut(false);
          }
        },
      },
    ]);
  };

  const commanderTitle = userProfile ? getCommanderTitle(userProfile.bestFloor) : '—';

  const stats = [
    { label: 'Total Descents', value: userProfile?.totalDescents ?? 0, icon: '⚔️' },
    { label: 'Best Floor Reached', value: userProfile?.bestFloor ?? 0, icon: '🏔️' },
    { label: 'Total Shards Earned', value: userProfile?.totalShardsEarned ?? 0, icon: '💎' },
    { label: 'Meta Perks Unlocked', value: userProfile?.unlockedPerks?.length ?? 0, icon: '✦' },
    { label: 'Shards Available', value: resources?.shards ?? 0, icon: '💠' },
    { label: 'Potions Available', value: resources?.potions ?? 0, icon: '🧪' },
  ];

  return (
    <SafeAreaView style={S.safeArea}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>COMMANDER FILE</Text>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Avatar + identity */}
        <View style={styles.identitySection}>
          <AvatarUploader
            currentUri={userProfile?.avatarUrl}
            onImageSelected={handleAvatarSelected}
            uploading={uploading}
            size={100}
          />
          <Text style={styles.commanderTitle}>{commanderTitle}</Text>
          <Text style={styles.username}>{userProfile?.username ?? '—'}</Text>
          <Text style={styles.email}>{firebaseUser?.email ?? '—'}</Text>
        </View>

        {/* Resources */}
        <View style={styles.resourcesRow}>
          <ShardCounter shards={resources?.shards ?? 0} size="lg" />
        </View>

        {/* Stats */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionLabel}>COMMANDER STATS</Text>
          {stats.map((stat) => (
            <View key={stat.label} style={styles.statRow}>
              <Text style={styles.statIcon}>{stat.icon}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
              <Text style={styles.statValue}>{stat.value.toLocaleString()}</Text>
            </View>
          ))}
        </View>

        {/* Meta perks */}
        {userProfile?.unlockedPerks && userProfile.unlockedPerks.length > 0 && (
          <View style={styles.perksSection}>
            <Text style={styles.sectionLabel}>SOUL-BOUND PERKS</Text>
            <View style={styles.perksWrap}>
              {userProfile.unlockedPerks.map((perk) => (
                <View key={perk} style={styles.perkChip}>
                  <Text style={styles.perkChipText}>{perk}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Logout */}
        <TouchableOpacity
          style={[styles.logoutBtn, loggingOut && { opacity: 0.6 }]}
          onPress={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? (
            <ActivityIndicator color={COLORS.dangerLight} size="small" />
          ) : (
            <Text style={styles.logoutText}>⚑ DEPART THE RIFT</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  back: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 13,
  },
  headerTitle: {
    fontFamily: FONTS.display,
    color: COLORS.gold,
    fontSize: 14,
    letterSpacing: 2,
  },
  scroll: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  identitySection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  commanderTitle: {
    fontFamily: FONTS.mono,
    color: COLORS.accentGlow,
    fontSize: 11,
    letterSpacing: 2,
    marginTop: SPACING.md,
  },
  username: {
    fontFamily: FONTS.display,
    color: COLORS.text,
    fontSize: 20,
    marginTop: 4,
  },
  email: {
    fontFamily: FONTS.body,
    color: COLORS.textMuted,
    fontSize: 13,
    marginTop: 2,
  },
  resourcesRow: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  statsSection: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  sectionLabel: {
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
  perksSection: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  perksWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  perkChip: {
    backgroundColor: COLORS.accent + '22',
    borderWidth: 1,
    borderColor: COLORS.accent,
    borderRadius: RADIUS.round,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
  },
  perkChipText: {
    fontFamily: FONTS.mono,
    color: COLORS.accentGlow,
    fontSize: 10,
  },
  logoutBtn: {
    borderWidth: 1,
    borderColor: COLORS.danger,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  logoutText: {
    fontFamily: FONTS.mono,
    color: COLORS.dangerLight,
    fontSize: 13,
    letterSpacing: 1,
  },
});

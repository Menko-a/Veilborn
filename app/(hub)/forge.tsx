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
import useAuth from '@/src/hooks/useAuth';
import useResources from '@/src/hooks/useResources';
import { PERK_POOL } from '@/src/constants/perkTypes';
import { updateUserProfile } from '@/src/services/authService';
import { spendShards } from '@/src/services/resourceService';
import { logAndComplete } from '@/src/services/transactionService';
import ShardCounter from '@/src/components/ShardCounter';
import { COLORS, FONTS, SPACING, RADIUS, S } from '@/src/constants/theme';

const META_UPGRADES = PERK_POOL.map((perk, i) => ({
  id: `meta-${i}`,
  name: perk.name,
  description: perk.description,
  rarity: perk.rarity,
  icon: perk.icon,
  cost: perk.rarity === 'common' ? 100 : perk.rarity === 'rare' ? 250 : 500,
}));

export default function ForgeScreen() {
  const { firebaseUser, userProfile, refreshProfile } = useAuth();
  const { resources } = useResources(firebaseUser?.uid ?? null);
  const [purchasing, setPurchasing] = useState<string | null>(null);

  const unlockedPerks = userProfile?.unlockedPerks ?? [];
  const shards = resources?.shards ?? 0;

  const handlePurchase = async (upgrade: (typeof META_UPGRADES)[number]) => {
    if (!firebaseUser || !userProfile) return;
    if (unlockedPerks.includes(upgrade.name)) {
      Alert.alert('Already Unlocked', 'This perk is already part of your meta-progression.');
      return;
    }
    if (shards < upgrade.cost) {
      Alert.alert('Insufficient Shards', `You need ${upgrade.cost} Shards to unlock this perk.`);
      return;
    }

    Alert.alert(
      'Forge Perk',
      `Spend ${upgrade.cost} Shards to permanently unlock "${upgrade.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Forge',
          onPress: async () => {
            setPurchasing(upgrade.id);
            try {
              const spent = await spendShards(firebaseUser.uid, upgrade.cost);
              if (!spent) {
                Alert.alert('Failed', 'Insufficient Shards.');
                return;
              }
              const newPerks = [...unlockedPerks, upgrade.name];
              await updateUserProfile(firebaseUser.uid, { unlockedPerks: newPerks });
              await logAndComplete(
                firebaseUser.uid,
                '',
                'perk_select',
                upgrade.cost,
                upgrade.id,
                `Meta perk unlocked: ${upgrade.name}`
              );
              await refreshProfile();
              Alert.alert('Perk Forged', `"${upgrade.name}" has been bound to your soul permanently.`);
            } catch {
              Alert.alert('Error', 'Failed to forge perk.');
            } finally {
              setPurchasing(null);
            }
          },
        },
      ]
    );
  };

  const rarityColor = (r: string) =>
    r === 'cursed' ? COLORS.dangerLight : r === 'rare' ? COLORS.accentGlow : COLORS.textMuted;

  return (
    <SafeAreaView style={S.safeArea}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>SHARD FORGE</Text>
          <Text style={styles.subtitle}>Spend Shards on permanent meta-progression perks</Text>
        </View>
        <ShardCounter shards={shards} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.sectionLabel}>AVAILABLE META PERKS</Text>
        <Text style={styles.loreText}>
          The Forge is where shards become legend. Once forged, a perk binds to your soul and
          persists across all future descents.
        </Text>

        {META_UPGRADES.map((upgrade) => {
          const isUnlocked = unlockedPerks.includes(upgrade.name);
          const canAfford = shards >= upgrade.cost;
          const isLoading = purchasing === upgrade.id;

          return (
            <TouchableOpacity
              key={upgrade.id}
              style={[
                styles.upgradeCard,
                isUnlocked && styles.upgradeCardUnlocked,
                !canAfford && !isUnlocked && styles.upgradeCardAfford,
              ]}
              onPress={() => handlePurchase(upgrade)}
              disabled={isUnlocked || isLoading}
              activeOpacity={0.85}
            >
              <View style={styles.upgradeHeader}>
                <Text style={styles.upgradeIcon}>{upgrade.icon}</Text>
                <View style={styles.upgradeTitleBlock}>
                  <Text style={styles.upgradeName}>{upgrade.name}</Text>
                  <Text style={[styles.upgradeRarity, { color: rarityColor(upgrade.rarity) }]}>
                    {upgrade.rarity.toUpperCase()}
                  </Text>
                </View>
                {isUnlocked ? (
                  <View style={styles.unlockedBadge}>
                    <Text style={styles.unlockedText}>✓ FORGED</Text>
                  </View>
                ) : isLoading ? (
                  <ActivityIndicator color={COLORS.gold} size="small" />
                ) : (
                  <View style={[styles.costBadge, !canAfford && styles.costBadgeNoMoney]}>
                    <Text style={[styles.costText, !canAfford && styles.costTextNoMoney]}>
                      💎 {upgrade.cost}
                    </Text>
                  </View>
                )}
              </View>
              <Text style={styles.upgradeDesc}>{upgrade.description}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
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
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 2,
    maxWidth: 200,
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
    marginBottom: SPACING.sm,
  },
  loreText: {
    fontFamily: FONTS.body,
    color: COLORS.textMuted,
    fontSize: 13,
    fontStyle: 'italic',
    marginBottom: SPACING.lg,
    lineHeight: 19,
  },
  upgradeCard: {
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  upgradeCardUnlocked: {
    borderColor: COLORS.gold,
    backgroundColor: 'rgba(201,168,76,0.06)',
  },
  upgradeCardAfford: { opacity: 0.65 },
  upgradeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  upgradeIcon: { fontSize: 24, marginRight: SPACING.md },
  upgradeTitleBlock: { flex: 1 },
  upgradeName: {
    fontFamily: FONTS.display,
    color: COLORS.text,
    fontSize: 13,
  },
  upgradeRarity: {
    fontFamily: FONTS.mono,
    fontSize: 9,
    letterSpacing: 1,
    marginTop: 1,
  },
  costBadge: {
    backgroundColor: COLORS.gold + '22',
    borderRadius: RADIUS.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
  },
  costBadgeNoMoney: {
    backgroundColor: COLORS.danger + '11',
    borderColor: COLORS.danger + '44',
  },
  costText: {
    fontFamily: FONTS.mono,
    color: COLORS.gold,
    fontSize: 11,
  },
  costTextNoMoney: { color: COLORS.textMuted },
  unlockedBadge: {
    backgroundColor: COLORS.gold + '22',
    borderRadius: RADIUS.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  unlockedText: {
    fontFamily: FONTS.mono,
    color: COLORS.gold,
    fontSize: 11,
  },
  upgradeDesc: {
    fontFamily: FONTS.body,
    color: COLORS.textMuted,
    fontSize: 13,
    lineHeight: 18,
  },
});

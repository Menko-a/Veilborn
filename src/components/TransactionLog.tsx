import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { Transaction } from '../types';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import { formatTimestamp } from '../utils/formatTimestamp';

interface Props {
  transactions: Transaction[];
  maxVisible?: number;
}

const TYPE_ICONS: Record<string, string> = {
  unit_draft: '⚔️',
  perk_select: '✦',
  shard_earn: '💎',
  shard_spend: '💸',
  heal: '💚',
  item_buy: '🪙',
  card_upgrade: '🃏',
};

const STATUS_COLORS: Record<string, string> = {
  pending: COLORS.gold,
  completed: COLORS.success,
  cancelled: COLORS.danger,
};

const TransactionLog: React.FC<Props> = ({ transactions, maxVisible = 20 }) => {
  const data = transactions.slice(0, maxVisible);

  const renderItem = ({ item }: { item: Transaction }) => {
    const isEarn = item.type === 'shard_earn';
    const amountColor = isEarn ? COLORS.successLight : COLORS.dangerLight;
    const amountPrefix = isEarn ? '+' : item.amount > 0 ? '-' : '';

    return (
      <View style={styles.row}>
        <Text style={styles.typeIcon}>{TYPE_ICONS[item.type] ?? '•'}</Text>
        <View style={styles.details}>
          <Text style={styles.desc} numberOfLines={1}>
            {item.description}
          </Text>
          <Text style={styles.date}>{formatTimestamp(item.createdAt)}</Text>
        </View>
        <View style={styles.rightCol}>
          {item.amount !== 0 && (
            <Text style={[styles.amount, { color: amountColor }]}>
              {amountPrefix}
              {Math.abs(item.amount)} 💎
            </Text>
          )}
          <Text style={[styles.status, { color: STATUS_COLORS[item.status] }]}>
            {item.status}
          </Text>
        </View>
      </View>
    );
  };

  if (data.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No transactions recorded.</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={data}
      keyExtractor={(item) => item.transactionId}
      renderItem={renderItem}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      scrollEnabled={false}
    />
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
  },
  typeIcon: { fontSize: 16, marginRight: SPACING.sm },
  details: { flex: 1 },
  desc: {
    fontFamily: FONTS.body,
    color: COLORS.text,
    fontSize: 13,
  },
  date: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 2,
  },
  rightCol: { alignItems: 'flex-end', minWidth: 70 },
  amount: {
    fontFamily: FONTS.mono,
    fontSize: 12,
  },
  status: {
    fontFamily: FONTS.mono,
    fontSize: 9,
    letterSpacing: 0.5,
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  empty: {
    padding: SPACING.md,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: FONTS.body,
    color: COLORS.textMuted,
    fontSize: 13,
  },
});

export default TransactionLog;

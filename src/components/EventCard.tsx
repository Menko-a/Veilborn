import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { EventDefinition, EventChoice } from '../constants/eventTypes';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';

interface Props {
  event: EventDefinition;
  onChoose: (choice: EventChoice) => void;
  disabled?: boolean;
}

const EventCard: React.FC<Props> = ({ event, onChoose, disabled = false }) => {
  const [hoveredChoice, setHoveredChoice] = useState<string | null>(null);

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={styles.eventIcon}>{event.icon}</Text>
        <View style={styles.titleBlock}>
          <Text style={styles.eventType}>{event.eventType.toUpperCase()}</Text>
          <Text style={styles.title}>{event.title}</Text>
        </View>
      </View>

      {/* Separator */}
      <View style={styles.rune} />

      {/* Description */}
      <Text style={styles.description}>{event.description}</Text>

      {/* Choices */}
      <View style={styles.choicesContainer}>
        {event.choices.map((choice) => (
          <TouchableOpacity
            key={choice.label}
            style={[
              styles.choiceBtn,
              hoveredChoice === choice.label && styles.choiceBtnActive,
              disabled && styles.choiceBtnDisabled,
            ]}
            onPress={() => !disabled && onChoose(choice)}
            onPressIn={() => setHoveredChoice(choice.label)}
            onPressOut={() => setHoveredChoice(null)}
            disabled={disabled}
            activeOpacity={0.8}
          >
            <View style={styles.choiceHeader}>
              <Text style={styles.choiceLabel}>[ {choice.label} ]</Text>
              <Text style={styles.choiceText}>{choice.text}</Text>
            </View>
            <Text style={styles.outcomeText}>→ {choice.visibleOutcome}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  eventIcon: { fontSize: 32, marginRight: SPACING.md },
  titleBlock: { flex: 1 },
  eventType: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 10,
    letterSpacing: 2,
  },
  title: {
    fontFamily: FONTS.display,
    color: COLORS.gold,
    fontSize: 16,
    marginTop: 2,
  },
  rune: {
    height: 1,
    backgroundColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  description: {
    fontFamily: FONTS.body,
    color: COLORS.text,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: SPACING.lg,
    fontStyle: 'italic',
  },
  choicesContainer: { gap: SPACING.sm },
  choiceBtn: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  choiceBtnActive: {
    borderColor: COLORS.accentGlow,
    backgroundColor: COLORS.veil,
  },
  choiceBtnDisabled: { opacity: 0.5 },
  choiceHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
    gap: SPACING.sm,
  },
  choiceLabel: {
    fontFamily: FONTS.mono,
    color: COLORS.gold,
    fontSize: 13,
  },
  choiceText: {
    fontFamily: FONTS.body,
    color: COLORS.text,
    fontSize: 14,
    flex: 1,
    lineHeight: 20,
  },
  outcomeText: {
    fontFamily: FONTS.body,
    color: COLORS.textMuted,
    fontSize: 12,
    fontStyle: 'italic',
  },
});

export default EventCard;

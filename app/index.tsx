import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import useAuth from '@/src/hooks/useAuth';
import { COLORS, FONTS, SPACING } from '@/src/constants/theme';

const { width } = Dimensions.get('window');

export default function SplashScreen() {
  const router = useRouter();
  const { firebaseUser, loading } = useAuth();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 6, useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0, duration: 1500, useNativeDriver: true }),
      ])
    ).start();
  }, [fadeAnim, scaleAnim, glowAnim]);

  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => {
        if (firebaseUser) {
          router.replace('/(hub)');
        } else {
          router.replace('/auth/login');
        }
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [loading, firebaseUser, router]);

  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] });

  return (
    <SafeAreaView style={styles.container}>
      {/* Fog overlay */}
      <View style={styles.fogOverlay} />

      <Animated.View
        style={[styles.content, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}
      >
        {/* Rune circle */}
        <Animated.View style={[styles.runeCircle, { opacity: glowOpacity }]}>
          <Text style={styles.runeText}>⬡</Text>
        </Animated.View>

        <Text style={styles.title}>VEILBORN</Text>
        <Text style={styles.tagline}>Command the forgotten. Survive the deep.</Text>

        <View style={styles.divider} />

        <Text style={styles.worldText}>⁂ Aethermoor Awaits ⁂</Text>
      </Animated.View>

      {/* Loading dots */}
      <Animated.View style={[styles.loadingContainer, { opacity: fadeAnim }]}>
        <Text style={styles.loadingText}>
          {loading ? 'AWAKENING THE VEIL...' : 'ENTERING THE RIFT...'}
        </Text>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fogOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.veil,
    opacity: 0.25,
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  runeCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: COLORS.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
    backgroundColor: COLORS.veil,
  },
  runeText: {
    fontSize: 48,
    color: COLORS.accentGlow,
  },
  title: {
    fontFamily: FONTS.display,
    fontSize: 38,
    color: COLORS.gold,
    letterSpacing: 6,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  tagline: {
    fontFamily: FONTS.body,
    fontSize: 15,
    color: COLORS.textMuted,
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  divider: {
    width: width * 0.5,
    height: 1,
    backgroundColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  worldText: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    color: COLORS.accent,
    letterSpacing: 2,
    textAlign: 'center',
  },
  loadingContainer: {
    position: 'absolute',
    bottom: SPACING.xxl,
  },
  loadingText: {
    fontFamily: FONTS.mono,
    fontSize: 10,
    color: COLORS.textMuted,
    letterSpacing: 2,
    textAlign: 'center',
  },
});

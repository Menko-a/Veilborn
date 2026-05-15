import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { agentLog } from '@/src/debug/agentLog';
import { registerUser } from '@/src/services/authService';
import { uploadAvatar } from '@/src/services/storageService';
import { initResources } from '@/src/services/resourceService';
import AvatarUploader from '@/src/components/AvatarUploader';
import { COLORS, FONTS, SPACING, RADIUS, S } from '@/src/constants/theme';

export default function RegisterScreen() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [error, setError] = useState('');

  const validate = (): string => {
    if (!username.trim() || username.trim().length < 2)
      return 'Username must be at least 2 characters.';
    if (!email.trim()) return 'Email is required.';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return 'Please enter a valid email.';
    if (!password) return 'Password is required.';
    if (password.length < 6) return 'Password must be at least 6 characters.';
    if (password !== confirmPassword) return 'Passwords do not match.';
    return '';
  };

  const handleRegister = async () => {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setLoading(true);
    try {
      // Register the user (gets uid from Firebase Auth)
      const fbUser = await registerUser(
        email.trim().toLowerCase(),
        password,
        username.trim(),
        ''
      );

      // Upload avatar if selected
      let avatarUrl = '';
      if (avatarUri) {
        setUploadingAvatar(true);
        try {
          avatarUrl = await uploadAvatar(fbUser.uid, avatarUri);
          // Update the user document with avatar URL
          const { updateUserProfile } = await import('@/src/services/authService');
          await updateUserProfile(fbUser.uid, { avatarUrl });
        } catch {
          // Avatar upload failed, continue without it
        } finally {
          setUploadingAvatar(false);
        }
      }

      // Initialize resources document
      await initResources(fbUser.uid, '');

      router.replace('/(hub)');
    } catch (e: any) {
      // #region agent log
      agentLog({
        location: 'register.tsx:handleRegister',
        message: 'register_catch',
        data: { code: e?.code, name: e?.name },
        hypothesisId: 'H1',
        runId: 'pre-fix',
      });
      // #endregion
      const msg =
        e.code === 'auth/email-already-in-use'
          ? 'This email is already registered.'
          : e.code === 'auth/invalid-email'
            ? 'Invalid email address.'
            : e.code === 'permission-denied'
              ? 'Could not save your commander profile (cloud rules). Deploy Firestore rules from this project, then try again.'
              : 'Registration failed. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
      setUploadingAvatar(false);
    }
  };

  return (
    <SafeAreaView style={S.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Back */}
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>FORGE YOUR LEGEND</Text>
            <Text style={styles.subtitle}>Create your Commander identity</Text>
          </View>

          {/* Avatar */}
          <View style={styles.avatarSection}>
            <AvatarUploader
              onImageSelected={setAvatarUri}
              uploading={uploadingAvatar}
              size={110}
            />
            <Text style={styles.avatarHint}>Upload your commander portrait</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <Text style={styles.label}>COMMANDER NAME</Text>
            <TextInput
              style={S.input}
              value={username}
              onChangeText={(t) => { setUsername(t); setError(''); }}
              placeholder="Enter your name, Commander"
              placeholderTextColor={COLORS.textMuted}
              autoCorrect={false}
              maxLength={20}
            />

            <Text style={styles.label}>EMAIL</Text>
            <TextInput
              style={S.input}
              value={email}
              onChangeText={(t) => { setEmail(t); setError(''); }}
              placeholder="commander@aethermoor.realm"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Text style={styles.label}>PASSWORD</Text>
            <TextInput
              style={S.input}
              value={password}
              onChangeText={(t) => { setPassword(t); setError(''); }}
              placeholder="Min. 6 characters"
              placeholderTextColor={COLORS.textMuted}
              secureTextEntry
            />

            <Text style={styles.label}>CONFIRM PASSWORD</Text>
            <TextInput
              style={S.input}
              value={confirmPassword}
              onChangeText={(t) => { setConfirmPassword(t); setError(''); }}
              placeholder="Repeat your password"
              placeholderTextColor={COLORS.textMuted}
              secureTextEntry
            />

            {error ? <Text style={S.errorText}>{error}</Text> : null}

            <TouchableOpacity
              style={[styles.registerBtn, loading && styles.btnDisabled]}
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color={COLORS.text} />
              ) : (
                <Text style={styles.registerBtnText}>⚔ BEGIN YOUR DESCENT</Text>
              )}
            </TouchableOpacity>
          </View>

          <Text style={styles.lore}>
            "Every Commander who enters the Rift leaves a fragment of themselves behind."
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    padding: SPACING.lg,
  },
  backBtn: {
    marginBottom: SPACING.md,
  },
  backText: {
    fontFamily: FONTS.mono,
    color: COLORS.textMuted,
    fontSize: 13,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  title: {
    fontFamily: FONTS.display,
    fontSize: 20,
    color: COLORS.gold,
    letterSpacing: 3,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    color: COLORS.textMuted,
    letterSpacing: 1,
    marginTop: SPACING.xs,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  avatarHint: {
    fontFamily: FONTS.body,
    color: COLORS.textMuted,
    fontSize: 12,
    marginTop: SPACING.sm,
    fontStyle: 'italic',
  },
  form: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  label: {
    fontFamily: FONTS.mono,
    fontSize: 10,
    color: COLORS.textMuted,
    letterSpacing: 2,
    marginBottom: SPACING.xs,
  },
  registerBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  btnDisabled: { opacity: 0.6 },
  registerBtnText: {
    fontFamily: FONTS.display,
    color: COLORS.background,
    fontSize: 13,
    letterSpacing: 2,
  },
  lore: {
    fontFamily: FONTS.body,
    color: COLORS.textMuted,
    fontSize: 13,
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
});

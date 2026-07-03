import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FormField } from '@/components/create/FormField';
import { AppText } from '@/components/shared/AppText';
import { ActionButton } from '@/components/shared/ActionButton';
import { Colors, Fonts, Radius, Spacing, cardShadow } from '@/constants/theme';
import { useApp } from '@/lib/app-context';

const DEMO_EMAIL = 'alex@westbridge.edu';
const DEMO_PASSWORD = 'demo';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { login, perspective } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSignIn() {
    setError('');
    setSubmitting(true);
    try {
      const result = await login(email, password);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.replace(perspective ? '/' : '/welcome');
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemoCredentials() {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setError('');
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + Spacing.xxl,
            paddingBottom: insets.bottom + Spacing.xxl,
          },
        ]}
        keyboardShouldPersistTaps="handled">
        <LinearGradient
          colors={[`${Colors.primary}24`, Colors.background]}
          style={styles.heroGlow}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        />

        <View style={styles.hero}>
          <AppText style={styles.logo}>Alma Matter</AppText>
          <AppText variant="title" style={styles.heading}>
            Welcome back
          </AppText>
          <AppText variant="body" muted style={styles.subheading}>
            Sign in to support campus causes and follow the societies you care about.
          </AppText>
        </View>

        <View style={styles.form}>
          <FormField
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@university.edu"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="emailAddress"
            autoComplete="email"
            editable={!submitting}
          />
          <FormField
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Your password"
            secureTextEntry
            textContentType="password"
            autoComplete="password"
            editable={!submitting}
            style={styles.passwordField}
          />

          {error ? <AppText style={styles.error}>{error}</AppText> : null}

          <ActionButton
            label={submitting ? 'Signing in…' : 'Sign in'}
            onPress={handleSignIn}
            style={styles.signInButton}
          />

          {submitting && (
            <View style={styles.loading}>
              <ActivityIndicator color={Colors.primary} />
            </View>
          )}
        </View>

        <Pressable
          onPress={fillDemoCredentials}
          disabled={submitting}
          style={({ pressed }) => [styles.demoCard, pressed && styles.demoPressed]}>
          <AppText variant="label" muted style={styles.demoLabel}>
            Demo account
          </AppText>
          <AppText variant="body" style={styles.demoText}>
            {DEMO_EMAIL}
          </AppText>
          <AppText variant="caption" muted>
            Tap to fill credentials · any password works in this preview
          </AppText>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1, backgroundColor: Colors.background },
  content: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
    justifyContent: 'center',
    gap: Spacing.xxl,
  },
  heroGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 280,
  },
  hero: { gap: Spacing.sm, alignItems: 'center' },
  logo: {
    fontFamily: Fonts.display.bold,
    fontSize: 32,
    color: Colors.primary,
    letterSpacing: -0.5,
  },
  heading: { textAlign: 'center', color: Colors.text },
  subheading: { textAlign: 'center', paddingHorizontal: Spacing.lg },
  form: { gap: 0 },
  passwordField: { marginBottom: 0 },
  error: {
    color: Colors.error,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  signInButton: { marginTop: Spacing.md },
  loading: { alignItems: 'center', paddingTop: Spacing.sm },
  demoCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.xs,
    ...cardShadow,
  },
  demoPressed: { opacity: 0.92 },
  demoLabel: { marginBottom: Spacing.xs },
  demoText: { fontFamily: Fonts.sans.semiBold, color: Colors.primary },
});

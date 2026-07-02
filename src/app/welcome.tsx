import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PerspectiveCard } from '@/components/welcome/PerspectiveCard';
import { AppText } from '@/components/shared/AppText';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { PERSPECTIVE_OPTIONS } from '@/lib/perspectives';
import { useApp } from '@/lib/app-context';
import type { AppPerspective } from '@/lib/types';

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { setPerspective } = useApp();
  const [selecting, setSelecting] = useState<AppPerspective | null>(null);

  async function handleSelect(p: AppPerspective) {
    setSelecting(p);
    try {
      await setPerspective(p);
      router.replace('/');
    } finally {
      setSelecting(null);
    }
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + Spacing.xxl, paddingBottom: insets.bottom + Spacing.xxl },
      ]}>
      <View style={styles.hero}>
        <AppText style={styles.logo}>Alma Matter</AppText>
        <AppText variant="title" style={styles.heading}>
          Choose your view
        </AppText>
        <AppText variant="body" muted style={styles.subheading}>
          Explore the app from a student, college, or alumni perspective.
        </AppText>
      </View>

      <View style={styles.cards}>
        {PERSPECTIVE_OPTIONS.map((option) => (
          <PerspectiveCard
            key={option.perspective}
            perspective={option.perspective}
            title={option.title}
            description={option.description}
            icon={option.icon}
            disabled={selecting !== null}
            onPress={() => handleSelect(option.perspective)}
          />
        ))}
      </View>

      {selecting && (
        <View style={styles.loading}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Colors.background },
  content: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
    justifyContent: 'center',
    gap: Spacing.xxl,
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
  cards: { gap: Spacing.md },
  loading: { alignItems: 'center', paddingTop: Spacing.sm },
});

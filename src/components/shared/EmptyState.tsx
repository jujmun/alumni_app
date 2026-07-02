import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/shared/AppText';
import { ActionButton } from '@/components/shared/ActionButton';
import { Colors, MaxContentWidth, Radius, cardShadow, tabBarBottomPadding } from '@/constants/theme';

type EmptyStateProps = {
  emoji?: string;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ emoji = '📭', title, message, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <AppText style={styles.emoji}>{emoji}</AppText>
      <AppText variant="subtitle" style={styles.title}>
        {title}
      </AppText>
      {message && (
        <AppText muted style={styles.message}>
          {message}
        </AppText>
      )}
      {actionLabel && onAction && (
        <ActionButton label={actionLabel} onPress={onAction} compact style={styles.action} />
      )}
    </View>
  );
}

export function ScreenContainer({
  children,
  padded = true,
  tabBarInset = true,
}: {
  children: React.ReactNode;
  padded?: boolean;
  tabBarInset?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const bottomPad = tabBarInset ? tabBarBottomPadding(insets.bottom) : 0;

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: bottomPad }]}>
      <View style={[styles.inner, padded && styles.padded]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  inner: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  padded: { paddingHorizontal: 16 },
  container: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...cardShadow,
  },
  emoji: { fontSize: 40, marginBottom: 12 },
  title: { textAlign: 'center', marginBottom: 8, color: Colors.primary },
  message: { textAlign: 'center' },
  action: { marginTop: 16, minWidth: 160 },
});

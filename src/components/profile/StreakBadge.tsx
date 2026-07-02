import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/shared/AppText';
import { Colors, Radius, Spacing } from '@/constants/theme';

type StreakBadgeProps = {
  streak: number;
};

export function StreakBadge({ streak }: StreakBadgeProps) {
  if (streak < 1) return null;

  return (
    <View style={styles.wrap}>
      <AppText style={styles.emoji}>🔥</AppText>
      <View>
        <AppText variant="caption" bold style={styles.count}>
          {streak}-day support streak
        </AppText>
        <AppText variant="caption" muted style={styles.sub}>
          Keep supporting campus causes daily
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.background,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginTop: Spacing.sm,
  },
  emoji: { fontSize: 28 },
  count: { color: Colors.accent, fontSize: 13 },
  sub: { fontSize: 11 },
});

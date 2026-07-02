import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/shared/AppText';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { BADGE_LABELS } from '@/lib/engagement';
import type { BadgeId } from '@/lib/types';

const BADGE_EMOJI: Record<BadgeId, string> = {
  first_donation: '💝',
  repeat_supporter: '⭐',
  campaign_launcher: '🚀',
  society_champion: '🏆',
  week_warrior: '🔥',
};

type BadgeRowProps = {
  badges: BadgeId[];
};

export function BadgeRow({ badges }: BadgeRowProps) {
  if (badges.length === 0) return null;

  return (
    <View style={styles.wrap}>
      <AppText variant="label" muted style={styles.heading}>
        Achievements
      </AppText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}>
        {badges.map((id) => {
          const badge = BADGE_LABELS[id];
          return (
            <View key={id} style={styles.badge}>
              <AppText style={styles.emoji}>{BADGE_EMOJI[id]}</AppText>
              <AppText variant="caption" bold style={styles.title}>
                {badge.title}
              </AppText>
              <AppText variant="caption" muted style={styles.desc} numberOfLines={2}>
                {badge.description}
              </AppText>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', gap: Spacing.sm, marginBottom: Spacing.md },
  heading: { marginTop: Spacing.sm, textAlign: 'center' },
  row: { gap: Spacing.sm, paddingHorizontal: Spacing.xs },
  badge: {
    width: 160,
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 4,
  },
  emoji: { fontSize: 22 },
  title: { color: Colors.text, fontSize: 13 },
  desc: { fontSize: 11, lineHeight: 15 },
});

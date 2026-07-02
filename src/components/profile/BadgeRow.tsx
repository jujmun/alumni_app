import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/shared/AppText';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { BADGE_LABELS } from '@/lib/engagement';
import type { BadgeId } from '@/lib/types';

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
      <View style={styles.row}>
        {badges.map((id) => {
          const badge = BADGE_LABELS[id];
          return (
            <View key={id} style={styles.badge}>
              <AppText style={styles.emoji}>
                {id === 'first_donation' && '💝'}
                {id === 'repeat_supporter' && '⭐'}
                {id === 'campaign_launcher' && '🚀'}
                {id === 'society_champion' && '🏆'}
                {id === 'week_warrior' && '🔥'}
              </AppText>
              <AppText variant="caption" bold style={styles.title}>
                {badge.title}
              </AppText>
              <AppText variant="caption" muted style={styles.desc} numberOfLines={2}>
                {badge.description}
              </AppText>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.sm },
  heading: { marginTop: Spacing.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  badge: {
    width: '47%',
    backgroundColor: Colors.background,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 2,
  },
  emoji: { fontSize: 22 },
  title: { color: Colors.primary, fontSize: 12 },
  desc: { fontSize: 10, lineHeight: 14 },
});

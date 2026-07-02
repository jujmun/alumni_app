import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/shared/AppText';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { timeAgo } from '@/lib/format';
import type { CampaignUpdate } from '@/lib/types';

export function CampaignUpdates({ updates }: { updates: CampaignUpdate[] }) {
  if (!updates.length) return null;

  return (
    <View style={styles.wrap}>
      <AppText variant="label" muted style={styles.heading}>
        Recent updates
      </AppText>
      {updates.map((u) => (
        <View key={u.id} style={styles.item}>
          <AppText variant="subtitle" style={styles.title}>
            {u.title}
          </AppText>
          <AppText variant="body" muted>
            {u.body}
          </AppText>
          <AppText variant="caption" muted>
            {timeAgo(u.createdAt)}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.md },
  heading: { marginBottom: Spacing.xs },
  item: {
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    padding: Spacing.lg,
    gap: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  title: { fontSize: 15, color: Colors.primary },
});

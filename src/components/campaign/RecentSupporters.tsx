import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/shared/AppText';
import { Avatar } from '@/components/shared/Avatar';
import { Colors, Spacing } from '@/constants/theme';
import type { Donation } from '@/lib/types';

type RecentSupportersProps = {
  donations: Donation[];
  compact?: boolean;
};

export function RecentSupporters({ donations, compact }: RecentSupportersProps) {
  if (donations.length === 0) return null;

  const recent = donations.slice(0, 3);
  const total = donations.length;
  const firstName = recent[0].donorName.split(' ')[0];
  const others = total - 1;

  let copy = `${firstName} supported`;
  if (others > 0) {
    copy = `${firstName} and ${others} other${others === 1 ? '' : 's'} supported`;
  }

  return (
    <View style={[styles.row, compact && styles.compact]}>
      <View style={styles.avatars}>
        {recent.map((d, i) => (
          <View key={d.id} style={[styles.avatarWrap, { marginLeft: i > 0 ? -8 : 0 }]}>
            <Avatar name={d.donorName} size={compact ? 22 : 26} />
          </View>
        ))}
      </View>
      <AppText variant="caption" muted style={styles.copy}>
        {copy}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  compact: { marginTop: 2 },
  avatars: { flexDirection: 'row', alignItems: 'center' },
  avatarWrap: {
    borderWidth: 2,
    borderColor: Colors.card,
    borderRadius: 999,
  },
  copy: { flex: 1, fontSize: 12 },
});

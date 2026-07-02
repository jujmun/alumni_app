import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/shared/AppText';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { formatCurrency, timeAgo } from '@/lib/format';
import type { Donation } from '@/lib/types';

type DonationRowProps = {
  donation: Donation;
  showCampaign?: boolean;
};

export function DonationRow({ donation, showCampaign }: DonationRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.avatar}>
        <AppText bold style={styles.initial}>
          {donation.donorName.charAt(0)}
        </AppText>
      </View>
      <View style={styles.content}>
        <View style={styles.top}>
          <AppText variant="caption" bold style={styles.name}>
            {donation.donorName}
          </AppText>
          <AppText variant="caption" bold style={styles.amount}>
            {formatCurrency(donation.amount)}
          </AppText>
        </View>
        {showCampaign && (
          <AppText variant="caption" muted numberOfLines={1}>
            {donation.campaignTitle}
          </AppText>
        )}
        {donation.message && (
          <AppText variant="caption" muted style={styles.message}>
            "{donation.message}"
          </AppText>
        )}
        <AppText variant="caption" muted>
          {timeAgo(donation.createdAt)}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  initial: { color: Colors.primary },
  content: { flex: 1, gap: 2 },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  name: { color: Colors.primary, flex: 1 },
  amount: { color: Colors.secondary },
  message: { fontStyle: 'italic' },
});

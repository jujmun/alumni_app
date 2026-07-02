import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/shared/AppText';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { daysUntil, getPercent, isToday, isUrgent, timeAgo } from '@/lib/format';
import { getMilestoneCopy } from '@/lib/engagement';
import type { Campaign, Donation } from '@/lib/types';

type CampaignMomentumProps = {
  campaign: Campaign;
  donations?: Donation[];
  trending?: boolean;
  compact?: boolean;
};

export function CampaignMomentum({
  campaign,
  donations = [],
  trending = false,
  compact = false,
}: CampaignMomentumProps) {
  const percent = getPercent(campaign.raised, campaign.goal);
  const donorsToday = donations.filter((d) => isToday(d.createdAt)).length;
  const daysLeft = daysUntil(campaign.deadline);
  const latestUpdate =
    campaign.updates.length > 0
      ? campaign.updates.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )[0]
      : null;
  const lastActivity = latestUpdate?.createdAt ?? campaign.createdAt;

  const labels: string[] = [];

  if (trending) labels.push('Trending');
  if (donorsToday > 0) {
    labels.push(`${donorsToday} donor${donorsToday === 1 ? '' : 's'} today`);
  }
  if (latestUpdate) {
    labels.push(`Updated ${timeAgo(lastActivity)}`);
  }
  if (isUrgent(campaign.deadline) && daysLeft !== null && daysLeft >= 0) {
    labels.push(daysLeft === 0 ? 'Ends today' : `${daysLeft} day${daysLeft === 1 ? '' : 's'} left`);
  }

  if (labels.length === 0 && percent >= 25) {
    labels.push(getMilestoneCopy(percent, campaign.title).split(' — ')[0] ?? `${percent}% funded`);
  }

  if (labels.length === 0) return null;

  return (
    <View style={[styles.row, compact && styles.compact]}>
      {labels.map((label) => (
        <View
          key={label}
          style={[styles.chip, label === 'Trending' && styles.trendingChip]}>
          <AppText
            variant="caption"
            style={[styles.chipText, label === 'Trending' && styles.trendingText]}>
            {label}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  compact: {
    paddingHorizontal: Spacing.md,
    marginTop: -Spacing.xs,
    marginBottom: Spacing.xs,
  },
  chip: {
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  trendingChip: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  chipText: { fontFamily: Fonts.sans.semiBold, color: Colors.textMuted, fontSize: 11 },
  trendingText: { color: Colors.card },
});

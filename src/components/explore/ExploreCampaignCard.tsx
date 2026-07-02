import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';

import { CampaignMomentum } from '@/components/campaign/CampaignMomentum';
import { FundingSnapshot } from '@/components/campaign/FundingSnapshot';
import { AppText } from '@/components/shared/AppText';
import { RemoteImage } from '@/components/shared/RemoteImage';
import { VerifiedBadge } from '@/components/shared/VerifiedBadge';
import { Colors, Radius, Spacing, cardShadow } from '@/constants/theme';
import { useApp } from '@/lib/app-context';
import type { Campaign } from '@/lib/types';

type ExploreCampaignCardProps = {
  campaign: Campaign;
  compact?: boolean;
};

export function ExploreCampaignCard({ campaign, compact }: ExploreCampaignCardProps) {
  const router = useRouter();
  const { getDonationsForCampaign, isCampaignTrending } = useApp();
  const donations = getDonationsForCampaign(campaign.id);

  return (
    <Pressable
      onPress={() => router.push(`/campaign/${campaign.id}` as Href)}
      style={({ pressed }) => [styles.card, compact && styles.compact, pressed && styles.pressed]}>
      <RemoteImage
        uri={campaign.coverImageUrl}
        fallbackSeed={campaign.id}
        style={styles.image}
        contentFit="cover"
      />
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <AppText variant="subtitle" numberOfLines={2} style={styles.title}>
            {campaign.title}
          </AppText>
          {campaign.verified && <VerifiedBadge compact />}
        </View>
        <AppText variant="caption" muted numberOfLines={1}>
          {campaign.societyName} · {campaign.campus}
        </AppText>
        <FundingSnapshot
          variant="compact"
          raised={campaign.raised}
          goal={campaign.goal}
          donorCount={campaign.donorCount}
        />
        <CampaignMomentum
          campaign={campaign}
          donations={donations}
          trending={isCampaignTrending(campaign)}
          compact
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    ...cardShadow,
  },
  compact: { marginBottom: Spacing.sm },
  pressed: { opacity: 0.92 },
  image: { width: 100, height: 100 },
  body: { flex: 1, padding: Spacing.md, gap: Spacing.xs, justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.xs },
  title: { flex: 1, fontSize: 15, color: Colors.primary },
});

import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useRouter, type Href } from 'expo-router';

import { FundingSnapshot } from '@/components/campaign/FundingSnapshot';
import { CampaignStory } from '@/components/feed/CampaignStory';
import { FeedActionRail } from '@/components/feed/FeedActionRail';
import { MediaCarousel } from '@/components/feed/MediaCarousel';
import { AppText } from '@/components/shared/AppText';
import { Avatar } from '@/components/shared/Avatar';
import { ImageBlurScrim } from '@/components/shared/ImageBlurScrim';
import { VerifiedBadge } from '@/components/shared/VerifiedBadge';
import { ActionButton } from '@/components/shared/ActionButton';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { formatShortDate } from '@/lib/format';
import type { Campaign, User } from '@/lib/types';

type FeedPostProps = {
  campaign: Campaign;
  organizer?: User;
  liked: boolean;
  saved: boolean;
  height: number;
  topInset: number;
  bottomInset: number;
  showDonate?: boolean;
  onDonate: (amount?: number) => void;
  onLike: () => void;
  onSave: () => void;
};

export function FeedPost({
  campaign,
  organizer,
  liked,
  saved,
  height,
  topInset,
  bottomInset,
  showDonate = true,
  onDonate,
  onLike,
  onSave,
}: FeedPostProps) {
  const router = useRouter();
  const [headerHeight, setHeaderHeight] = useState(0);
  const [bottomHeight, setBottomHeight] = useState(0);
  const images = [campaign.coverImageUrl, ...campaign.imageUrls.filter((u) => u !== campaign.coverImageUrl)];

  return (
    <View style={[styles.post, { height }]}>
      <View style={styles.mediaLayer}>
        <MediaCarousel
          images={images}
          fill
          fallbackSeed={campaign.id}
          onImagePress={() => router.push(`/campaign/${campaign.id}` as Href)}
        />
      </View>

      {headerHeight > 0 && (
        <ImageBlurScrim
          style={[styles.topBlur, { top: topInset, height: headerHeight }]}
        />
      )}

      <Pressable
        style={[styles.postHeader, { top: topInset }]}
        onLayout={(e) => setHeaderHeight(e.nativeEvent.layout.height)}
        onPress={() => router.push(`/campaign/${campaign.id}` as Href)}>
        <Avatar name={organizer?.name ?? campaign.societyName} imageUrl={organizer?.avatarUrl} size={36} />
        <View style={styles.postHeaderText}>
          <View style={styles.nameRow}>
            <AppText bold style={styles.societyName}>
              {campaign.societyName}
            </AppText>
            {campaign.verified && <VerifiedBadge compact />}
          </View>
          <AppText variant="caption" muted>
            {formatShortDate(campaign.createdAt)}
          </AppText>
        </View>
        <SymbolView
          name={{ ios: 'ellipsis', android: 'more_horiz', web: 'more_horiz' }}
          size={18}
          tintColor={Colors.textMuted}
        />
      </Pressable>

      <View style={[styles.bottomZone, { bottom: bottomInset }]} pointerEvents="box-none">
        {bottomHeight > 0 && (
          <ImageBlurScrim style={[styles.bottomBlur, { height: bottomHeight }]} />
        )}

        <View
          style={styles.body}
          onLayout={(e) => setBottomHeight(e.nativeEvent.layout.height)}>
          <CampaignStory title={campaign.title} shortDescription={campaign.shortDescription} />

          <View style={styles.bottomRow}>
            <View style={styles.fundingPanel}>
              <FundingSnapshot
                variant="feed"
                raised={campaign.raised}
                goal={campaign.goal}
                donorCount={campaign.donorCount}
                showPercentEnd={false}
              />
            </View>

            <FeedActionRail
              campaignId={campaign.id}
              campaignTitle={campaign.title}
              liked={liked}
              saved={saved}
              likeCount={campaign.likeCount}
              saveCount={campaign.saveCount}
              onLike={onLike}
              onSave={onSave}
            />
          </View>

          {showDonate && (
            <View style={styles.donateRow}>
              <ActionButton label="Donate" onPress={() => onDonate()} compact style={styles.donateBtn} />
              <Pressable style={styles.quickChip} onPress={() => onDonate(25)}>
                <AppText variant="caption" bold style={styles.quickChipText}>
                  £25
                </AppText>
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  post: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: Colors.text,
  },
  mediaLayer: {
    ...StyleSheet.absoluteFill,
  },
  topBlur: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 1,
  },
  postHeader: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
    zIndex: 2,
  },
  postHeaderText: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  societyName: { fontSize: 14 },
  bottomZone: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 2,
  },
  bottomBlur: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  body: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
    gap: Spacing.md,
    zIndex: 1,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  fundingPanel: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    padding: Spacing.md,
  },
  donateRow: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'center' },
  donateBtn: { flex: 1 },
  quickChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.accent,
    backgroundColor: 'rgba(255,248,241,0.9)',
  },
  quickChipText: { color: Colors.accent },
});

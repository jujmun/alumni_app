import { Dimensions, Pressable, Share, StyleSheet, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useRouter, type Href } from 'expo-router';

import { FundingSnapshot } from '@/components/campaign/FundingSnapshot';
import { CampaignMomentum } from '@/components/campaign/CampaignMomentum';
import { RecentSupporters } from '@/components/campaign/RecentSupporters';
import { LikeButton } from '@/components/feed/LikeButton';
import { MediaCarousel } from '@/components/feed/MediaCarousel';
import { AppText } from '@/components/shared/AppText';
import { Avatar } from '@/components/shared/Avatar';
import { VerifiedBadge } from '@/components/shared/VerifiedBadge';
import { ActionButton } from '@/components/shared/ActionButton';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useHaptics } from '@/hooks/use-haptics';
import { campaignShareMessage, timeAgo } from '@/lib/format';
import type { Campaign, Donation, User } from '@/lib/types';

const IMAGE_SIZE = Dimensions.get('window').width;

type FeedPostProps = {
  campaign: Campaign;
  organizer?: User;
  liked: boolean;
  saved: boolean;
  donations: Donation[];
  commentCount: number;
  trending?: boolean;
  onDonate: (amount?: number) => void;
  onLike: () => void;
  onSave: () => void;
};

export function FeedPost({
  campaign,
  organizer,
  liked,
  saved,
  donations,
  commentCount,
  trending = false,
  onDonate,
  onLike,
  onSave,
}: FeedPostProps) {
  const router = useRouter();
  const haptics = useHaptics();
  const images = [campaign.coverImageUrl, ...campaign.imageUrls.filter((u) => u !== campaign.coverImageUrl)];

  async function handleShare() {
    await Share.share({ message: campaignShareMessage(campaign.title, campaign.id) });
  }

  function handleSave() {
    haptics.light();
    onSave();
  }

  return (
    <View style={styles.post}>
      <Pressable
        style={styles.postHeader}
        onPress={() => router.push(`/campaign/${campaign.id}` as Href)}>
        <Avatar name={organizer?.name ?? campaign.societyName} imageUrl={organizer?.avatarUrl} size={32} />
        <View style={styles.postHeaderText}>
          <View style={styles.nameRow}>
            <AppText bold style={styles.societyName}>
              {campaign.societyName}
            </AppText>
            {campaign.verified && <VerifiedBadge compact />}
          </View>
          <AppText variant="caption" muted>
            {timeAgo(campaign.createdAt)}
          </AppText>
        </View>
        <SymbolView
          name={{ ios: 'ellipsis', android: 'more_horiz', web: 'more_horiz' }}
          size={18}
          tintColor={Colors.textMuted}
        />
      </Pressable>

      <Pressable onPress={() => router.push(`/campaign/${campaign.id}` as Href)}>
        <MediaCarousel images={images} height={IMAGE_SIZE} fallbackSeed={campaign.id} />
      </Pressable>

      <View style={styles.actions}>
        <View style={styles.actionsLeft}>
          <LikeButton liked={liked} onPress={onLike} />
          <Pressable onPress={() => router.push(`/campaign/${campaign.id}` as Href)} hitSlop={10}>
            <SymbolView
              name={{ ios: 'bubble.right', android: 'chat_bubble_outline', web: 'chat_bubble_outline' }}
              size={24}
              tintColor={Colors.text}
            />
          </Pressable>
          <Pressable onPress={handleShare} hitSlop={10}>
            <SymbolView
              name={{ ios: 'paperplane', android: 'send', web: 'send' }}
              size={24}
              tintColor={Colors.text}
            />
          </Pressable>
        </View>
        <Pressable onPress={handleSave} hitSlop={10}>
          <SymbolView
            name={{ ios: saved ? 'bookmark.fill' : 'bookmark', android: 'bookmark_border', web: 'bookmark_border' }}
            size={24}
            tintColor={saved ? Colors.primary : Colors.text}
          />
        </Pressable>
      </View>

      <View style={styles.body}>
        {(campaign.likeCount > 0 || campaign.saveCount > 0) && (
          <AppText variant="caption" bold style={styles.socialCounts}>
            {campaign.likeCount > 0 && `${campaign.likeCount.toLocaleString()} like${campaign.likeCount === 1 ? '' : 's'}`}
            {campaign.likeCount > 0 && campaign.saveCount > 0 && ' · '}
            {campaign.saveCount > 0 && `${campaign.saveCount} saved`}
          </AppText>
        )}

        <FundingSnapshot
          variant="feed"
          raised={campaign.raised}
          goal={campaign.goal}
          donorCount={campaign.donorCount}
        />

        <CampaignMomentum campaign={campaign} donations={donations} trending={trending} compact />

        <RecentSupporters donations={donations} compact />

        <AppText style={styles.caption}>
          <AppText bold>{campaign.societyName}</AppText>{' '}
          <AppText>{campaign.title}</AppText>
          {' — '}
          <AppText muted>{campaign.shortDescription}</AppText>
        </AppText>

        {commentCount > 0 && (
          <Pressable onPress={() => router.push(`/campaign/${campaign.id}` as Href)}>
            <AppText variant="caption" muted style={styles.commentsLink}>
              View all {commentCount} comment{commentCount === 1 ? '' : 's'}
            </AppText>
          </Pressable>
        )}

        <View style={styles.donateRow}>
          <ActionButton label="Donate" onPress={() => onDonate()} compact style={styles.donateBtn} />
          <Pressable style={styles.quickChip} onPress={() => onDonate(25)}>
            <AppText variant="caption" bold style={styles.quickChipText}>
              £25
            </AppText>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  post: {
    backgroundColor: Colors.card,
    marginBottom: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  postHeaderText: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  societyName: { fontSize: 14 },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  actionsLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.lg },
  body: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  socialCounts: { color: Colors.text, fontSize: 13 },
  caption: { fontSize: 14, lineHeight: 20 },
  commentsLink: { marginTop: -4 },
  donateRow: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'center', marginTop: Spacing.xs },
  donateBtn: { flex: 1 },
  quickChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.accent,
    backgroundColor: Colors.background,
  },
  quickChipText: { color: Colors.accent },
});

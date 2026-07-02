import { Pressable, Share, StyleSheet, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useRouter, type Href } from 'expo-router';

import { FundingSnapshot } from '@/components/campaign/FundingSnapshot';
import { MediaCarousel } from '@/components/feed/MediaCarousel';
import { AppText } from '@/components/shared/AppText';
import { Avatar } from '@/components/shared/Avatar';
import { VerifiedBadge } from '@/components/shared/VerifiedBadge';
import { ActionButton } from '@/components/shared/ActionButton';
import { Colors, Radius, Spacing } from '@/constants/theme';
import type { Campaign, User } from '@/lib/types';

type FeedCardProps = {
  campaign: Campaign;
  organizer?: User;
  liked: boolean;
  saved: boolean;
  showDonate?: boolean;
  onDonate: () => void;
  onLike: () => void;
  onSave: () => void;
  cardHeight: number;
};

export function FeedCard({
  campaign,
  organizer,
  liked,
  saved,
  showDonate = true,
  onDonate,
  onLike,
  onSave,
  cardHeight,
}: FeedCardProps) {
  const router = useRouter();
  const images = [campaign.coverImageUrl, ...campaign.imageUrls.filter((u) => u !== campaign.coverImageUrl)];

  async function handleShare() {
    await Share.share({ message: `Support "${campaign.title}" on Alma Matter` });
  }

  return (
    <View style={[styles.card, { height: cardHeight }]}>
      <Pressable
        style={styles.media}
        onPress={() => router.push(`/campaign/${campaign.id}` as Href)}>
        <MediaCarousel images={images} fill />
      </Pressable>

      <View style={styles.footer}>
        <View style={styles.headerRow}>
          <Avatar name={organizer?.name ?? campaign.societyName} imageUrl={organizer?.avatarUrl} size={36} />
          <View style={styles.headerText}>
            <AppText variant="caption" bold numberOfLines={1}>
              {campaign.societyName}
            </AppText>
            <AppText variant="caption" muted numberOfLines={1}>
              {campaign.campus} · {organizer?.name ?? 'Organizer'}
            </AppText>
          </View>
          {campaign.verified && <VerifiedBadge compact />}
        </View>

        <AppText variant="subtitle" numberOfLines={2} style={styles.title}>
          {campaign.title}
        </AppText>
        <AppText variant="caption" muted numberOfLines={2}>
          {campaign.shortDescription}
        </AppText>

        <FundingSnapshot
          variant="feed"
          raised={campaign.raised}
          goal={campaign.goal}
          donorCount={campaign.donorCount}
        />

        <View style={styles.actions}>
          {showDonate && (
            <ActionButton label="Donate" onPress={onDonate} style={styles.donateBtn} compact />
          )}
          <Pressable onPress={onLike} style={styles.iconBtn} hitSlop={8}>
            <SymbolView
              name={{ ios: liked ? 'heart.fill' : 'heart', android: 'favorite', web: 'favorite' }}
              size={22}
              tintColor={liked ? Colors.accent : Colors.textMuted}
            />
          </Pressable>
          <Pressable onPress={onSave} style={styles.iconBtn} hitSlop={8}>
            <SymbolView
              name={{ ios: saved ? 'bookmark.fill' : 'bookmark', android: 'bookmark', web: 'bookmark' }}
              size={22}
              tintColor={saved ? Colors.primary : Colors.textMuted}
            />
          </Pressable>
          <Pressable onPress={handleShare} style={styles.iconBtn} hitSlop={8}>
            <SymbolView
              name={{ ios: 'square.and.arrow.up', android: 'share', web: 'share' }}
              size={22}
              tintColor={Colors.textMuted}
            />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    overflow: 'hidden',
    flexDirection: 'column',
  },
  media: {
    flex: 1,
    minHeight: 0,
  },
  footer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
    gap: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.card,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  headerText: { flex: 1 },
  title: { color: Colors.primary, fontSize: 16 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.xs },
  donateBtn: { flex: 1 },
  iconBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.md,
    backgroundColor: Colors.background,
  },
});

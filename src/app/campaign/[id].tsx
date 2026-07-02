import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CampaignMomentum } from '@/components/campaign/CampaignMomentum';
import { CampaignUpdates } from '@/components/campaign/CampaignUpdates';
import { DonateSheet } from '@/components/campaign/DonateSheet';
import { DonationRow } from '@/components/campaign/DonationRow';
import { FundingSnapshot } from '@/components/campaign/FundingSnapshot';
import { MilestoneCelebration } from '@/components/campaign/MilestoneCelebration';
import { RecentSupporters } from '@/components/campaign/RecentSupporters';
import { SuggestedAmounts } from '@/components/campaign/SuggestedAmounts';
import { TrustBlock } from '@/components/campaign/TrustBlock';
import { MediaCarousel } from '@/components/feed/MediaCarousel';
import { CommentSection } from '@/components/social/CommentSection';
import { ActionButton } from '@/components/shared/ActionButton';
import { AppText } from '@/components/shared/AppText';
import { Avatar } from '@/components/shared/Avatar';
import { VerifiedBadge } from '@/components/shared/VerifiedBadge';
import { Toast } from '@/components/shared/Toast';
import { Colors, Fonts, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { BADGE_LABELS } from '@/lib/engagement';
import { campaignShareMessage, formatDeadline } from '@/lib/format';
import { useApp } from '@/lib/app-context';

export default function CampaignDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    isLoading,
    getCampaignById,
    getUserById,
    getDonationsForCampaign,
    getCommentsForCampaign,
    addDonation,
    addComment,
    toggleLike,
    toggleSave,
    toggleFollowSociety,
    isLiked,
    isSaved,
    isFollowingSociety,
    isCampaignTrending,
    reportCampaign,
    currentUser,
  } = useApp();

  const [donateVisible, setDonateVisible] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [suggestedAmount, setSuggestedAmount] = useState<number | null>(25);
  const [milestone, setMilestone] = useState<{
    percent: number;
    title: string;
    id: string;
  } | null>(null);

  const campaign = getCampaignById(id ?? '');
  const organizer = campaign ? getUserById(campaign.organizerId) : undefined;
  const donations = campaign ? getDonationsForCampaign(campaign.id) : [];
  const comments = campaign ? getCommentsForCampaign(campaign.id) : [];
  const following = campaign?.societyId ? isFollowingSociety(campaign.societyId) : false;

  const hideToast = useCallback(() => setToast(null), []);

  if (isLoading) {
    return (
      <View style={[styles.loading, { paddingTop: insets.top }]}>
        <ActivityIndicator color={Colors.primary} size="large" />
      </View>
    );
  }

  if (!campaign) {
    return (
      <View style={[styles.loading, { paddingTop: insets.top }]}>
        <AppText variant="subtitle">Campaign not found</AppText>
        <Pressable onPress={() => router.back()}>
          <AppText style={styles.link}>Go back</AppText>
        </Pressable>
      </View>
    );
  }

  const activeCampaign = campaign;
  const images = [
    activeCampaign.coverImageUrl,
    ...activeCampaign.imageUrls.filter((u) => u !== activeCampaign.coverImageUrl),
  ];
  const deadline = formatDeadline(activeCampaign.deadline);

  function handleReport() {
    Alert.alert('Report campaign', 'Thanks — our team will review this campaign.', [
      { text: 'OK', onPress: () => reportCampaign(activeCampaign.id) },
    ]);
    setToast('Report submitted. Thank you.');
  }

  function handleFollowSociety() {
    if (!activeCampaign.societyId) return;
    const badges = toggleFollowSociety(activeCampaign.societyId);
    setToast(following ? 'Unfollowed society' : `Following ${activeCampaign.societyName}`);
    if (badges.length > 0) {
      setTimeout(
        () => setToast(`Achievement unlocked: ${BADGE_LABELS[badges[0]].title}`),
        1500,
      );
    }
  }

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 88 }]}>
        <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
          <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
            <SymbolView name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }} size={22} tintColor={Colors.card} />
          </Pressable>
          <Pressable onPress={handleReport} hitSlop={8}>
            <SymbolView name={{ ios: 'flag', android: 'flag', web: 'flag' }} size={20} tintColor={Colors.card} />
          </Pressable>
        </View>

        <MediaCarousel images={images} height={300} fallbackSeed={campaign.id} />

        <View style={styles.body}>
          <View style={styles.metaRow}>
            <AppText variant="label" style={styles.category}>
              {campaign.category}
            </AppText>
            {campaign.verified && <VerifiedBadge compact />}
          </View>

          <AppText variant="title" style={styles.title}>
            {campaign.title}
          </AppText>

          <View style={styles.organizerRow}>
            <Avatar name={organizer?.name ?? 'Organizer'} imageUrl={organizer?.avatarUrl} size={44} />
            <View style={styles.organizerText}>
              <AppText bold>{organizer?.name}</AppText>
              <Pressable
                onPress={() =>
                  campaign.societyId && router.push(`/society/${campaign.societyId}` as Href)
                }>
                <AppText variant="caption" style={styles.societyLink}>
                  {campaign.societyName} · {campaign.campus}
                </AppText>
              </Pressable>
            </View>
          </View>

          {campaign.societyId && (
            <ActionButton
              label={following ? 'Following society' : 'Follow society'}
              variant={following ? 'secondary' : 'primary'}
              onPress={handleFollowSociety}
              compact
            />
          )}

          <View style={styles.growthPanel}>
            <FundingSnapshot
              variant="hero"
              raised={campaign.raised}
              goal={campaign.goal}
              donorCount={campaign.donorCount}
            />
            {deadline && <AppText variant="caption" muted>Deadline: {deadline}</AppText>}
            {campaign.likeCount > 0 && (
              <AppText variant="caption" muted>
                {campaign.likeCount} like{campaign.likeCount === 1 ? '' : 's'}
              </AppText>
            )}
            <CampaignMomentum
              campaign={campaign}
              donations={donations}
              trending={isCampaignTrending(campaign)}
            />
            <RecentSupporters donations={donations} />
          </View>

          <TrustBlock
            beneficiary={campaign.beneficiary}
            verified={campaign.verified}
            societyName={campaign.societyName}
          />

          <AppText variant="label" muted style={styles.section}>
            Why this matters
          </AppText>
          <AppText variant="body">{campaign.whyItMatters ?? campaign.story}</AppText>

          <AppText variant="label" muted style={styles.section}>
            Full story
          </AppText>
          <AppText variant="body">{campaign.story}</AppText>

          <SuggestedAmounts
            selected={suggestedAmount}
            onSelect={(amt) => {
              setSuggestedAmount(amt);
              setDonateVisible(true);
            }}
          />

          <CampaignUpdates updates={campaign.updates} />

          <AppText variant="label" muted style={styles.section}>
            Recent support
          </AppText>
          {donations.length === 0 ? (
            <AppText muted>Be the first to support this campaign.</AppText>
          ) : (
            donations.slice(0, 5).map((d) => <DonationRow key={d.id} donation={d} />)
          )}

          <CommentSection
            comments={comments}
            onAddComment={(body) => {
              const badges = addComment(campaign.id, body);
              if (badges.length > 0) {
                setToast(`Achievement unlocked: ${BADGE_LABELS[badges[0]].title}`);
              }
            }}
          />

          <View style={styles.socialRow}>
            <Pressable
              onPress={() => {
                toggleLike(campaign.id);
                setToast(isLiked(campaign.id) ? 'Like removed' : 'Campaign liked');
              }}
              style={styles.socialBtn}>
              <AppText>{isLiked(campaign.id) ? '♥ Liked' : '♡ Like'}</AppText>
            </Pressable>
            <Pressable
              onPress={() => {
                const nowSaved = toggleSave(campaign.id);
                setToast(nowSaved ? 'Saved to profile' : 'Removed from saved');
              }}
              style={styles.socialBtn}>
              <AppText>{isSaved(campaign.id) ? '★ Saved' : '☆ Save'}</AppText>
            </Pressable>
            <Pressable
              onPress={() =>
                Share.share({ message: campaignShareMessage(campaign.title, campaign.id) })
              }
              style={styles.socialBtn}>
              <AppText>Share</AppText>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <ActionButton label="Donate now" onPress={() => setDonateVisible(true)} />
      </View>

      <DonateSheet
        visible={donateVisible}
        campaignTitle={campaign.title}
        defaultDonorName={currentUser.name}
        initialAmount={suggestedAmount}
        onClose={() => setDonateVisible(false)}
        onSubmit={(params) => {
          const result = addDonation({
            campaignId: campaign.id,
            donorName: params.donorName || currentUser.name,
            amount: params.amount,
            message: params.message,
          });
          setDonateVisible(false);
          if (result.milestone) {
            setMilestone({
              percent: result.milestone,
              title: campaign.title,
              id: campaign.id,
            });
          } else {
            setToast('Thank you for your support!');
          }
          if (result.newBadges.length > 0) {
            setTimeout(
              () => setToast(`Achievement unlocked: ${BADGE_LABELS[result.newBadges[0]].title}`),
              result.milestone ? 2000 : 0,
            );
          }
        }}
      />

      {milestone && (
        <MilestoneCelebration
          visible={!!milestone}
          percent={milestone.percent}
          campaignTitle={milestone.title}
          campaignId={milestone.id}
          onClose={() => setMilestone(null)}
        />
      )}

      <Toast message={toast} onHide={hideToast} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  link: { fontFamily: Fonts.sans.semiBold, color: Colors.accent },
  scroll: { maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { padding: Spacing.lg, gap: Spacing.md },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  category: { color: Colors.primary },
  title: { color: Colors.primary },
  organizerRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  organizerText: { flex: 1 },
  societyLink: { fontFamily: Fonts.sans.semiBold, color: Colors.primary },
  growthPanel: { gap: Spacing.md },
  section: { marginTop: Spacing.sm },
  socialRow: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.md },
  socialBtn: {
    flex: 1,
    padding: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    backgroundColor: Colors.card,
    borderTopWidth: 1,
    borderColor: Colors.border,
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    width: '100%',
  },
});

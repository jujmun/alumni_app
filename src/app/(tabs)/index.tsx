import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CampusDashboard } from '@/components/college/CampusDashboard';
import { DonateSheet } from '@/components/campaign/DonateSheet';
import { MilestoneCelebration } from '@/components/campaign/MilestoneCelebration';
import { FeedHeader } from '@/components/feed/FeedHeader';
import { FeedPost } from '@/components/feed/FeedPost';
import { StoriesRow } from '@/components/feed/StoriesRow';
import { EmptyState } from '@/components/shared/EmptyState';
import { Toast } from '@/components/shared/Toast';
import { Colors, Spacing } from '@/constants/theme';
import { useTabBarPadding } from '@/hooks/use-tab-bar-padding';
import { BADGE_LABELS } from '@/lib/engagement';
import { useApp } from '@/lib/app-context';
import type { Campaign, FeedMode } from '@/lib/types';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const tabPadding = useTabBarPadding();
  const router = useRouter();
  const {
    isLoading,
    getFeedCampaigns,
    getUserById,
    getSocietyById,
    getActiveStories,
    markStoryViewed,
    isStoryViewed,
    getDonationsForCampaign,
    isLiked,
    isSaved,
    isCampaignTrending,
    toggleLike,
    toggleSave,
    addDonation,
    refreshData,
    currentUser,
    data,
    perspective,
    canDonate,
  } = useApp();

  const [donateCampaign, setDonateCampaign] = useState<Campaign | null>(null);
  const [donateAmount, setDonateAmount] = useState<number | null>(25);
  const [toast, setToast] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [milestone, setMilestone] = useState<{
    percent: number;
    title: string;
    id: string;
  } | null>(null);

  const feedMode: FeedMode = perspective === 'alumni' ? 'following' : 'for_you';
  const campaigns = useMemo(() => getFeedCampaigns(feedMode), [getFeedCampaigns, feedMode]);
  const hideToast = useCallback(() => setToast(null), []);

  async function onRefresh() {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  }

  function showBadgeToasts(badges: string[]) {
    if (badges.length > 0) {
      const label = BADGE_LABELS[badges[0] as keyof typeof BADGE_LABELS]?.title;
      if (label) setToast(`Achievement unlocked: ${label}`);
    }
  }

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={Colors.primary} size="large" />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: tabPadding }]}>
      <FeedHeader />

      {perspective === 'college' ? (
        <CampusDashboard refreshing={refreshing} onRefresh={onRefresh} />
      ) : (
        <FlatList
            data={campaigns}
            keyExtractor={(item) => item.id}
            style={styles.list}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
            }
            ListHeaderComponent={
              <StoriesRow
                stories={getActiveStories()}
                getSocietyById={getSocietyById}
                isStoryViewed={isStoryViewed}
                onMarkViewed={markStoryViewed}
              />
            }
            ListEmptyComponent={
              <EmptyState
                title={feedMode === 'following' ? 'No followed campaigns' : 'No campaigns yet'}
                message={
                  feedMode === 'following'
                    ? 'Follow societies from campaign pages to see their campaigns here.'
                    : 'Explore campus causes or create your first campaign.'
                }
                actionLabel={feedMode === 'following' ? 'Explore' : 'Create campaign'}
                onAction={() =>
                  router.push((feedMode === 'following' ? '/explore' : '/create') as Href)
                }
              />
            }
            renderItem={({ item }) => (
              <FeedPost
                campaign={item}
                organizer={getUserById(item.organizerId)}
                liked={isLiked(item.id)}
                saved={isSaved(item.id)}
                donations={getDonationsForCampaign(item.id)}
                trending={isCampaignTrending(item)}
                showDonate={canDonate}
                onDonate={(amount) => {
                  setDonateAmount(amount ?? 25);
                  setDonateCampaign(item);
                }}
                onLike={() => toggleLike(item.id)}
                onSave={() => {
                  const nowSaved = toggleSave(item.id);
                  setToast(nowSaved ? 'Saved to profile' : 'Removed from saved');
                }}
              />
            )}
          />
      )}

      {canDonate && donateCampaign && (
        <DonateSheet
          visible={!!donateCampaign}
          campaignTitle={donateCampaign.title}
          defaultDonorName={currentUser.name}
          initialAmount={donateAmount}
          onClose={() => {
            setDonateCampaign(null);
            setDonateAmount(25);
          }}
          onSubmit={(params) => {
            const result = addDonation({
              campaignId: donateCampaign.id,
              donorName: params.donorName || currentUser.name,
              amount: params.amount,
              message: params.message,
            });
            setDonateCampaign(null);
            setDonateAmount(25);
            if (result.milestone) {
              setMilestone({
                percent: result.milestone,
                title: donateCampaign.title,
                id: donateCampaign.id,
              });
            } else {
              setToast('Thank you for your support!');
            }
            showBadgeToasts(result.newBadges);
            if (result.streakBroken) {
              setTimeout(() => setToast('Welcome back — your support streak starts fresh'), 2500);
            }
          }}
        />
      )}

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
  container: { flex: 1, backgroundColor: Colors.background },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { flex: 1, minHeight: 0 },
  listContent: { paddingBottom: Spacing.sm, flexGrow: 1 },
});

import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';

import { ExploreCampaignCard } from '@/components/explore/ExploreCampaignCard';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { EmptyState, ScreenContainer } from '@/components/shared/EmptyState';
import { AppText } from '@/components/shared/AppText';
import { ActionButton } from '@/components/shared/ActionButton';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useApp } from '@/lib/app-context';

type Tab = 'campaigns' | 'saved' | 'following';

export default function ProfileScreen() {
  const router = useRouter();
  const {
    isLoading,
    currentUser,
    getMyCampaigns,
    getSavedCampaigns,
    data,
    perspective,
    clearPerspective,
    logout,
  } = useApp();
  const [tab, setTab] = useState<Tab>('campaigns');

  const myCampaigns = getMyCampaigns();
  const saved = getSavedCampaigns();
  const following = data.societies.filter((s) => data.followedSocietyIds.includes(s.id));

  const supportedCount = data.donations.filter((d) => d.donorId === currentUser.id).length;
  const campusCampaigns =
    perspective === 'college'
      ? data.campaigns.filter((c) => c.campus === currentUser.school)
      : [];

  async function handleSwitchPerspective() {
    await clearPerspective();
    router.replace('/welcome');
  }

  async function handleSignOut() {
    await logout();
    router.replace('/login');
  }

  if (isLoading) {
    return (
      <ScreenContainer>
        <View style={styles.loading}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer padded={false}>
      <FlatList
        ListHeaderComponent={
          <>
            <View style={styles.headerPad}>
              <ProfileHeader
                user={currentUser}
                perspective={perspective}
                stats={{
                  campaigns:
                    perspective === 'college' ? campusCampaigns.length : myCampaigns.length,
                  supported: supportedCount,
                  following: following.length,
                  streak: data.engagement.supportStreak,
                }}
                badges={data.engagement.earnedBadges}
              />

              {perspective !== 'college' && (
                <View style={styles.tabs}>
                  {(['campaigns', 'saved', 'following'] as Tab[]).map((t) => (
                    <Pressable
                      key={t}
                      onPress={() => setTab(t)}
                      style={[styles.tab, tab === t && styles.tabActive]}>
                      <AppText variant="caption" bold={tab === t} style={tab === t ? styles.tabTextActive : styles.tabText}>
                        {t === 'campaigns' ? 'My campaigns' : t === 'saved' ? 'Saved' : 'Following'}
                      </AppText>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          </>
        }
        data={
          perspective === 'college'
            ? campusCampaigns
            : tab === 'campaigns'
              ? myCampaigns
              : tab === 'saved'
                ? saved
                : []
        }
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.cardPad}>
            <ExploreCampaignCard campaign={item} compact />
          </View>
        )}
        ListEmptyComponent={
          perspective === 'college' ? (
            <View style={styles.cardPad}>
              <EmptyState
                title="No campus campaigns"
                message="Fundraising campaigns at your institution will appear here."
              />
            </View>
          ) : tab === 'following' ? (
            <View style={styles.followingList}>
              {following.length === 0 ? (
                <EmptyState title="Not following anyone yet" message="Follow societies from campaign pages." />
              ) : (
                following.map((s) => (
                  <Pressable
                    key={s.id}
                    style={styles.societyRow}
                    onPress={() => router.push(`/society/${s.id}` as Href)}>
                    <AppText variant="subtitle" style={styles.societyName}>
                      {s.name}
                    </AppText>
                    <AppText variant="caption" muted>
                      {s.campus}
                    </AppText>
                  </Pressable>
                ))
              )}
            </View>
          ) : (
            <View style={styles.cardPad}>
              <EmptyState
                title={tab === 'campaigns' ? 'No campaigns yet' : 'Nothing saved'}
                message={tab === 'campaigns' ? 'Create your first campaign from the Create tab.' : 'Save campaigns from the home feed.'}
              />
            </View>
          )
        }
      />

      <View style={styles.footerActions}>
        <ActionButton label="Switch perspective" variant="secondary" onPress={handleSwitchPerspective} />
        <ActionButton label="Sign out" variant="ghost" onPress={handleSignOut} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  headerPad: { paddingHorizontal: 16 },
  tabs: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md, marginBottom: Spacing.lg },
  tab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderRadius: Radius.md,
    backgroundColor: Colors.background,
  },
  tabActive: { backgroundColor: Colors.primary },
  tabText: { color: Colors.textMuted },
  tabTextActive: { color: Colors.card },
  list: { paddingBottom: Spacing.sm },
  cardPad: { paddingHorizontal: 16, marginBottom: Spacing.sm },
  followingList: { paddingHorizontal: 16, gap: Spacing.sm },
  societyRow: {
    padding: Spacing.lg,
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  societyName: { color: Colors.primary, fontSize: 15 },
  footerActions: { padding: Spacing.lg, paddingBottom: Spacing.xxl, gap: Spacing.sm },
});

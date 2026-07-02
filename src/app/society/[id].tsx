import { ActivityIndicator, FlatList, Pressable, Share, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FundingSnapshot } from '@/components/campaign/FundingSnapshot';
import { ExploreCampaignCard } from '@/components/explore/ExploreCampaignCard';
import { AppText } from '@/components/shared/AppText';
import { ActionButton } from '@/components/shared/ActionButton';
import { RemoteImage } from '@/components/shared/RemoteImage';
import { VerifiedBadge } from '@/components/shared/VerifiedBadge';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { formatCurrency, societyShareMessage, timeAgo } from '@/lib/format';
import { useApp } from '@/lib/app-context';

export default function SocietyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    isLoading,
    getSocietyById,
    data,
    toggleFollowSociety,
    isFollowingSociety,
    getSocietyStats,
    getSocietyActivity,
    getSocietyTopSupporters,
  } = useApp();

  const society = getSocietyById(id ?? '');
  const campaigns = data.campaigns.filter((c) => c.societyId === id);
  const following = society ? isFollowingSociety(society.id) : false;
  const stats = id ? getSocietyStats(id) : { followerCount: 0, activeCampaigns: 0, totalRaised: 0 };
  const activity = id ? getSocietyActivity(id).slice(0, 8) : [];
  const topSupporters = id ? getSocietyTopSupporters(id) : [];

  if (isLoading || !society) {
    return (
      <View style={[styles.loading, { paddingTop: insets.top }]}>
        <ActivityIndicator color={Colors.primary} />
      </View>
    );
  }

  async function handleShare() {
    if (!society) return;
    await Share.share({ message: societyShareMessage(society.name, society.id) });
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <Pressable onPress={() => router.back()} style={styles.back}>
        <SymbolView name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }} size={22} tintColor={Colors.primary} />
      </Pressable>

      {society.imageUrl && (
        <RemoteImage
          uri={society.imageUrl}
          fallbackSeed={society.id}
          style={styles.hero}
          contentFit="cover"
        />
      )}

      <View style={styles.header}>
        <AppText variant="title" style={styles.name}>
          {society.name}
        </AppText>
        <AppText variant="caption" muted>
          {society.campus}
        </AppText>
        {society.verified && <VerifiedBadge label="Verified society" />}
        {society.description && (
          <AppText variant="body" muted>
            {society.description}
          </AppText>
        )}

        <View style={styles.statsBar}>
          <View style={styles.stat}>
            <AppText variant="subtitle" bold style={styles.statValue}>
              {stats.followerCount.toLocaleString()}
            </AppText>
            <AppText variant="caption" muted>
              Followers
            </AppText>
          </View>
          <View style={styles.stat}>
            <AppText variant="subtitle" bold style={styles.statValue}>
              {stats.activeCampaigns}
            </AppText>
            <AppText variant="caption" muted>
              Campaigns
            </AppText>
          </View>
          <View style={styles.stat}>
            <FundingSnapshot
              variant="stat"
              raised={stats.totalRaised}
              goal={1}
              showProgress={false}
              showDonors={false}
            />
            <AppText variant="caption" muted>
              Raised
            </AppText>
          </View>
        </View>

        <View style={styles.actions}>
          <ActionButton
            label={following ? 'Following' : 'Follow'}
            variant={following ? 'secondary' : 'primary'}
            onPress={() => toggleFollowSociety(society.id)}
            style={styles.followBtn}
          />
          <Pressable style={styles.shareBtn} onPress={handleShare}>
            <SymbolView name={{ ios: 'square.and.arrow.up', android: 'share', web: 'share' }} size={20} tintColor={Colors.primary} />
          </Pressable>
        </View>
      </View>

      {topSupporters.length > 0 && (
        <View style={styles.section}>
          <AppText variant="label" muted>
            Top supporters
          </AppText>
          {topSupporters.map((s) => (
            <View key={s.name} style={styles.supporterRow}>
              <AppText bold>{s.name}</AppText>
              <AppText variant="caption" muted>
                {formatCurrency(s.amount)}
              </AppText>
            </View>
          ))}
        </View>
      )}

      {activity.length > 0 && (
        <View style={styles.section}>
          <AppText variant="label" muted>
            Recent activity
          </AppText>
          {activity.map((item) => (
            <Pressable
              key={item.id}
              style={styles.activityRow}
              onPress={() => router.push(`/campaign/${item.campaignId}` as Href)}>
              <AppText variant="caption" bold>
                {item.title}
              </AppText>
              <AppText variant="caption" muted numberOfLines={2}>
                {item.body}
              </AppText>
              <AppText variant="caption" muted style={styles.activityTime}>
                {timeAgo(item.createdAt)}
              </AppText>
            </Pressable>
          ))}
        </View>
      )}

      <AppText variant="label" muted style={styles.sectionLabel}>
        Active campaigns
      </AppText>

      <FlatList
        data={campaigns}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <ExploreCampaignCard campaign={item} compact />}
        ListEmptyComponent={<AppText muted style={styles.empty}>No active campaigns.</AppText>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  back: { padding: Spacing.lg },
  hero: { width: '100%', height: 160 },
  header: { padding: Spacing.lg, gap: Spacing.sm },
  name: { color: Colors.primary },
  statsBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginTop: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  stat: { alignItems: 'center', gap: 2 },
  statValue: { color: Colors.primary, fontSize: 16 },
  actions: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'center', marginTop: Spacing.sm },
  followBtn: { flex: 1 },
  shareBtn: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.card,
  },
  section: { paddingHorizontal: Spacing.lg, gap: Spacing.sm, marginBottom: Spacing.lg },
  supporterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  activityRow: {
    padding: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 2,
  },
  activityTime: { marginTop: 2 },
  sectionLabel: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.sm },
  list: { paddingHorizontal: Spacing.lg, gap: Spacing.sm, paddingBottom: 32 },
  empty: { paddingHorizontal: Spacing.lg },
});

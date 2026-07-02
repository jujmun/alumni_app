import { useMemo } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';

import { ExploreCampaignCard } from '@/components/explore/ExploreCampaignCard';
import { AppText } from '@/components/shared/AppText';
import { EmptyState } from '@/components/shared/EmptyState';
import { Colors, Fonts, Radius, Spacing, fundingPanelBg } from '@/constants/theme';
import { formatCurrency } from '@/lib/format';
import { useApp } from '@/lib/app-context';

type CampusDashboardProps = {
  refreshing: boolean;
  onRefresh: () => void;
};

export function CampusDashboard({ refreshing, onRefresh }: CampusDashboardProps) {
  const { currentUser, data, getSocietyActivity } = useApp();
  const campus = currentUser.school;

  const campusCampaigns = useMemo(
    () => data.campaigns.filter((c) => c.campus === campus),
    [data.campaigns, campus],
  );

  const campusSocieties = useMemo(
    () => data.societies.filter((s) => s.campus === campus),
    [data.societies, campus],
  );

  const stats = useMemo(() => {
    const totalRaised = campusCampaigns.reduce((sum, c) => sum + c.raised, 0);
    const totalDonors = campusCampaigns.reduce((sum, c) => sum + c.donorCount, 0);
    return {
      totalRaised,
      activeCampaigns: campusCampaigns.length,
      totalDonors,
      societies: campusSocieties.length,
    };
  }, [campusCampaigns, campusSocieties.length]);

  const recentActivity = useMemo(() => {
    const items = campusSocieties.flatMap((society) => getSocietyActivity(society.id));
    return items
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 4);
  }, [campusSocieties, getSocietyActivity]);

  return (
    <FlatList
      data={campusCampaigns}
      keyExtractor={(item) => item.id}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.listContent}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
      }
      ListHeaderComponent={
        <View style={styles.header}>
          <AppText variant="title" style={styles.campusTitle}>
            {campus}
          </AppText>
          <AppText variant="caption" muted>
            Campus fundraising overview
          </AppText>

          <View style={styles.statsGrid}>
            <StatCard label="Total raised" value={formatCurrency(stats.totalRaised)} highlight />
            <StatCard label="Active campaigns" value={String(stats.activeCampaigns)} />
            <StatCard label="Total donors" value={String(stats.totalDonors)} />
            <StatCard label="Societies" value={String(stats.societies)} />
          </View>

          {recentActivity.length > 0 && (
            <View style={styles.activitySection}>
              <AppText variant="label" muted style={styles.sectionLabel}>
                Recent activity
              </AppText>
              {recentActivity.map((item) => (
                <View key={item.id} style={styles.activityRow}>
                  <AppText variant="caption" bold numberOfLines={1}>
                    {item.title}
                  </AppText>
                  <AppText variant="caption" muted numberOfLines={2}>
                    {item.body}
                  </AppText>
                </View>
              ))}
            </View>
          )}

          <AppText variant="label" muted style={styles.sectionLabel}>
            Campus campaigns
          </AppText>
        </View>
      }
      ListEmptyComponent={
        <EmptyState
          title="No campus campaigns"
          message="There are no active fundraising campaigns at this institution yet."
        />
      }
      renderItem={({ item }) => <ExploreCampaignCard campaign={item} compact />}
    />
  );
}

function StatCard({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <View style={[styles.statCard, highlight && styles.statCardHighlight]}>
      <AppText
        style={[styles.statValue, highlight && styles.statValueHighlight]}
        numberOfLines={1}
        adjustsFontSizeToFit>
        {value}
      </AppText>
      <AppText variant="caption" muted style={styles.statLabel}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  listContent: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xl, gap: Spacing.sm },
  header: { gap: Spacing.md, paddingTop: Spacing.sm, paddingBottom: Spacing.sm },
  campusTitle: { color: Colors.primary },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  statCard: {
    flexGrow: 1,
    flexBasis: '46%',
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: 4,
  },
  statCardHighlight: {
    backgroundColor: fundingPanelBg,
    borderColor: `${Colors.secondary}40`,
  },
  statValue: {
    fontFamily: Fonts.display.bold,
    fontSize: 20,
    lineHeight: 26,
    color: Colors.text,
  },
  statValueHighlight: { color: Colors.secondary },
  statLabel: { textTransform: 'uppercase', letterSpacing: 0.4 },
  activitySection: { gap: Spacing.sm },
  activityRow: {
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: 2,
  },
  sectionLabel: { marginTop: Spacing.xs },
});

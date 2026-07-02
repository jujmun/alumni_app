import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, TextInput, View } from 'react-native';

import { ExploreCampaignCard } from '@/components/explore/ExploreCampaignCard';
import {
  CATEGORY_OPTIONS,
  EXPLORE_FILTERS,
  FilterChips,
} from '@/components/explore/FilterChips';
import { EmptyState, ScreenContainer } from '@/components/shared/EmptyState';
import { AppText } from '@/components/shared/AppText';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useApp } from '@/lib/app-context';
import type { Category } from '@/lib/types';

export default function ExploreScreen() {
  const { isLoading, getExploreCampaigns } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [filter, setFilter] = useState('all');

  const results = useMemo(
    () =>
      getExploreCampaigns({
        query,
        category: category as Category | 'All',
        filter: filter as 'all' | 'trending' | 'urgent',
      }),
    [getExploreCampaigns, query, category, filter],
  );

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
    <ScreenContainer>
      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <AppText variant="title" style={styles.heading}>
              Explore
            </AppText>
            <AppText variant="caption" muted style={styles.sub}>
              Browse societies, campuses, and causes
            </AppText>

            <TextInput
              style={styles.search}
              placeholder="Search campaigns, societies, campuses..."
              placeholderTextColor={Colors.textMuted}
              value={query}
              onChangeText={setQuery}
            />

            <FilterChips selected={filter} onSelect={setFilter} options={EXPLORE_FILTERS} />
            <FilterChips selected={category} onSelect={setCategory} options={CATEGORY_OPTIONS} />
          </View>
        }
        ListEmptyComponent={
          <EmptyState title="No campaigns found" message="Try a different search or filter." />
        }
        renderItem={({ item }) => <ExploreCampaignCard campaign={item} compact />}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { gap: Spacing.sm, paddingTop: Spacing.md, paddingBottom: Spacing.md },
  heading: { color: Colors.primary },
  sub: { marginBottom: Spacing.sm },
  search: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
    fontFamily: Fonts.sans.regular,
    fontSize: 15,
    color: Colors.text,
    backgroundColor: Colors.card,
    marginBottom: Spacing.xs,
  },
  list: { gap: Spacing.md, paddingBottom: Spacing.lg, flexGrow: 1 },
});

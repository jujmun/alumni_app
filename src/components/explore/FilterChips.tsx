import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { AppText } from '@/components/shared/AppText';
import { Colors, Radius } from '@/constants/theme';
import { CATEGORIES, type Category } from '@/lib/types';

type FilterChipsProps = {
  selected: string;
  onSelect: (value: string) => void;
  options: { label: string; value: string }[];
};

export function FilterChips({ selected, onSelect, options }: FilterChipsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.row}>
      {options.map((opt) => {
        const active = selected === opt.value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onSelect(opt.value)}
            style={[styles.chip, active && styles.chipActive]}>
            <AppText variant="caption" style={[styles.text, active && styles.textActive]} bold={active}>
              {opt.label}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export const CATEGORY_OPTIONS = [
  { label: 'All', value: 'All' },
  ...CATEGORIES.map((c) => ({ label: c, value: c })),
];

export const EXPLORE_FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Trending', value: 'trending' },
  { label: 'Urgent', value: 'urgent' },
];

export const FEED_MODES = [
  { label: 'For you', value: 'for_you' },
  { label: 'Following', value: 'following' },
  { label: 'Urgent', value: 'urgent' },
];

const styles = StyleSheet.create({
  scroll: { flexGrow: 0, flexShrink: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.full,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    alignSelf: 'flex-start',
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primaryDark },
  text: { color: Colors.textMuted },
  textActive: { color: Colors.card },
});

export type { Category };

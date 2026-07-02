import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/shared/AppText';
import { Colors, Radius } from '@/constants/theme';

const AMOUNTS = [10, 25, 50, 100];

type SuggestedAmountsProps = {
  selected: number | null;
  onSelect: (amount: number) => void;
};

export function SuggestedAmounts({ selected, onSelect }: SuggestedAmountsProps) {
  return (
    <>
      <AppText variant="label" muted style={styles.label}>
        Suggested amounts
      </AppText>
      <View style={styles.row}>
        {AMOUNTS.map((amt) => (
          <Pressable
            key={amt}
            onPress={() => onSelect(amt)}
            style={[styles.chip, selected === amt && styles.chipActive]}>
            <AppText bold style={[styles.text, selected === amt && styles.textActive]}>
              £{amt}
            </AppText>
          </Pressable>
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  label: { marginBottom: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  chipActive: { backgroundColor: Colors.accent, borderColor: Colors.accentDark },
  text: { color: Colors.primary, fontSize: 14 },
  textActive: { color: Colors.card },
});

import { StyleSheet, View } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { AppText } from '@/components/shared/AppText';
import { Colors, Fonts, Radius } from '@/constants/theme';

type VerifiedBadgeProps = {
  label?: string;
  compact?: boolean;
};

export function VerifiedBadge({ label = 'Verified', compact }: VerifiedBadgeProps) {
  return (
    <View style={[styles.badge, compact && styles.compact]}>
      <SymbolView
        name={{ ios: 'checkmark.seal.fill', android: 'verified', web: 'verified' }}
        size={compact ? 12 : 14}
        tintColor={Colors.primary}
      />
      {!compact && (
        <AppText variant="caption" style={styles.text}>
          {label}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: `${Colors.primary}12`,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  compact: { paddingHorizontal: 4, paddingVertical: 2 },
  text: { fontFamily: Fonts.sans.semiBold, color: Colors.primary, fontSize: 11 },
});

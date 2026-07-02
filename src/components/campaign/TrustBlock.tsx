import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/shared/AppText';
import { VerifiedBadge } from '@/components/shared/VerifiedBadge';
import { Colors, Radius, Spacing, cardShadow } from '@/constants/theme';
import { formatCurrency } from '@/lib/format';

type TrustBadgeProps = {
  beneficiary: string;
  verified: boolean;
  societyName: string;
};

export function TrustBlock({ beneficiary, verified, societyName }: TrustBadgeProps) {
  return (
    <View style={styles.block}>
      <AppText variant="label" muted style={styles.label}>
        Transparency
      </AppText>
      <AppText variant="body" style={styles.line}>
        Funds go to: <AppText bold>{beneficiary}</AppText>
      </AppText>
      <AppText variant="caption" muted>
        Collected by {societyName}
      </AppText>
      {verified && (
        <View style={styles.badgeRow}>
          <VerifiedBadge label="Verified society" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    backgroundColor: Colors.background,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    ...cardShadow,
  },
  label: { marginBottom: Spacing.xs },
  line: { color: Colors.text },
  badgeRow: { marginTop: Spacing.xs },
});

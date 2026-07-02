import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/shared/AppText';
import { Colors, Fonts, Spacing } from '@/constants/theme';

type StepIndicatorProps = {
  current: number;
  total?: number;
  labels?: string[];
};

export function StepIndicator({ current, total = 3, labels }: StepIndicatorProps) {
  return (
    <View style={styles.wrap}>
      {Array.from({ length: total }).map((_, i) => (
        <View key={i} style={styles.stepRow}>
          <View style={[styles.dot, i <= current && styles.dotActive]}>
            <AppText variant="caption" style={[styles.num, i <= current && styles.numActive]} bold>
              {i + 1}
            </AppText>
          </View>
          {labels?.[i] && (
            <AppText variant="caption" muted style={i === current && styles.labelActive}>
              {labels[i]}
            </AppText>
          )}
          {i < total - 1 && <View style={[styles.line, i < current && styles.lineActive]} />}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.lg },
  stepRow: { flexDirection: 'row', alignItems: 'center' },
  dot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotActive: { borderColor: Colors.secondary, backgroundColor: Colors.secondary },
  num: { color: Colors.textMuted, fontSize: 12 },
  numActive: { color: Colors.card },
  labelActive: { fontFamily: Fonts.sans.semiBold, color: Colors.secondary },
  line: { width: 24, height: 2, backgroundColor: Colors.border, marginHorizontal: 4 },
  lineActive: { backgroundColor: Colors.secondary },
});

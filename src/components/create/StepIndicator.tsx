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
      <View style={styles.track}>
        {Array.from({ length: total }).map((_, i) => (
          <View key={i} style={styles.stepCol}>
            <View style={styles.dotRow}>
              <View
                style={[
                  styles.line,
                  i === 0 && styles.lineHidden,
                  i > 0 && i <= current && styles.lineActive,
                ]}
              />
              <View style={[styles.dot, i <= current && styles.dotActive]}>
                <AppText variant="caption" style={[styles.num, i <= current && styles.numActive]} bold>
                  {i + 1}
                </AppText>
              </View>
              <View
                style={[
                  styles.line,
                  i === total - 1 && styles.lineHidden,
                  i < current && styles.lineActive,
                ]}
              />
            </View>

            {labels?.[i] ? (
              <AppText
                variant="caption"
                muted={i !== current}
                style={[styles.stepLabel, i === current && styles.labelActive]}
                numberOfLines={1}>
                {labels[i]}
              </AppText>
            ) : null}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },
  track: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  stepCol: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  dotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  dot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.card,
    flexShrink: 0,
  },
  dotActive: { borderColor: Colors.secondary, backgroundColor: Colors.secondary },
  num: { color: Colors.textMuted, fontSize: 13 },
  numActive: { color: Colors.card },
  line: {
    flex: 1,
    height: 2,
    backgroundColor: Colors.border,
  },
  lineHidden: { backgroundColor: 'transparent' },
  lineActive: { backgroundColor: Colors.secondary },
  stepLabel: {
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 16,
    width: '100%',
  },
  labelActive: { fontFamily: Fonts.sans.semiBold, color: Colors.secondary },
});

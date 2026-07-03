import { StyleSheet, View, type ViewStyle } from 'react-native';

import { ProgressBar } from '@/components/campaign/ProgressBar';
import { AppText } from '@/components/shared/AppText';
import { Colors, Fonts, Radius, Spacing, fundingPanelBg } from '@/constants/theme';
import { formatCurrency, getPercent } from '@/lib/format';

type FundingSnapshotProps = {
  raised: number;
  goal: number;
  donorCount?: number;
  variant: 'hero' | 'feed' | 'compact' | 'stat';
  showProgress?: boolean;
  showDonors?: boolean;
  showPercentEnd?: boolean;
  style?: ViewStyle;
};

const VARIANT_CONFIG = {
  hero: {
    amountSize: 40,
    amountLineHeight: 50,
    amountWeight: Fonts.display.bold,
    progressHeight: 12,
    showPill: true,
  },
  feed: {
    amountSize: 26,
    amountLineHeight: 34,
    amountWeight: Fonts.display.bold,
    progressHeight: 8,
    showPill: false,
  },
  compact: {
    amountSize: 18,
    amountLineHeight: 24,
    amountWeight: Fonts.display.semiBold,
    progressHeight: 6,
    showPill: false,
  },
  stat: {
    amountSize: 20,
    amountLineHeight: 26,
    amountWeight: Fonts.display.bold,
    progressHeight: 0,
    showPill: false,
  },
} as const;

export function FundingSnapshot({
  raised,
  goal,
  donorCount,
  variant,
  showProgress = variant !== 'stat',
  showDonors = true,
  showPercentEnd,
  style,
}: FundingSnapshotProps) {
  const percent = getPercent(raised, goal);
  const config = VARIANT_CONFIG[variant];
  const isHero = variant === 'hero';
  const isStat = variant === 'stat';

  const goalLine = isStat
    ? null
    : `of ${formatCurrency(goal)} goal${showDonors && donorCount !== undefined ? ` · ${donorCount} donor${donorCount === 1 ? '' : 's'}` : ''}`;

  return (
    <View
      style={[
        styles.base,
        isHero && styles.heroPanel,
        isStat && styles.statBlock,
        style,
      ]}>
      <View style={[styles.topRow, isStat && styles.statTop]}>
        <View style={styles.amountBlock}>
          <AppText
            style={[
              styles.amount,
              {
                fontFamily: config.amountWeight,
                fontSize: config.amountSize,
                lineHeight: config.amountLineHeight,
                color: Colors.secondary,
              },
            ]}>
            {formatCurrency(raised)}
          </AppText>
          {!isStat && (
            <AppText variant="caption" muted style={styles.raisedLabel}>
              raised
            </AppText>
          )}
        </View>
        {config.showPill && (
          <View style={styles.percentPill}>
            <AppText style={styles.percentPillText}>{percent}%</AppText>
          </View>
        )}
      </View>

      {showProgress && config.progressHeight > 0 && (
        <ProgressBar
          percent={percent}
          height={config.progressHeight}
          fundingTrack
          showPercentEnd={showPercentEnd ?? false}
        />
      )}

      {!isStat && goalLine && (
        <AppText variant="caption" muted style={styles.goalLine}>
          {goalLine}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { gap: Spacing.sm },
  heroPanel: {
    backgroundColor: fundingPanelBg,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  statBlock: {
    backgroundColor: fundingPanelBg,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    alignItems: 'center',
    minWidth: 88,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  statTop: { justifyContent: 'center' },
  amountBlock: { flex: 1, gap: 2, overflow: 'visible' },
  amount: { letterSpacing: -0.5, overflow: 'visible' },
  raisedLabel: { textTransform: 'lowercase', marginTop: 2 },
  percentPill: {
    backgroundColor: Colors.secondary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  percentPillText: {
    fontFamily: Fonts.sans.bold,
    fontSize: 15,
    color: Colors.card,
  },
  goalLine: { marginTop: -2 },
});

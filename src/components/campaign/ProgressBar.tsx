import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { AppText } from '@/components/shared/AppText';
import { Colors, Fonts, fundingTrackBg } from '@/constants/theme';

type ProgressBarProps = {
  percent: number;
  height?: number;
  trackColor?: string;
  fillColor?: string;
  animated?: boolean;
  fundingTrack?: boolean;
  showPercentEnd?: boolean;
};

export function ProgressBar({
  percent,
  height = 6,
  trackColor,
  fillColor,
  animated = true,
  fundingTrack = false,
  showPercentEnd = false,
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, percent));
  const width = useSharedValue(clamped);

  useEffect(() => {
    if (animated) {
      width.value = withSpring(clamped, { damping: 18, stiffness: 120 });
    } else {
      width.value = clamped;
    }
  }, [clamped, animated, width]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${width.value}%`,
  }));

  const resolvedTrackColor =
    trackColor ?? (fundingTrack ? fundingTrackBg : Colors.border);

  return (
    <View style={styles.wrap}>
      <View
        style={[
          styles.track,
          { height, borderRadius: height / 2 },
          { backgroundColor: resolvedTrackColor },
        ]}>
        <Animated.View
          style={[
            styles.fill,
            { height, borderRadius: height / 2 },
            fillColor ? { backgroundColor: fillColor } : null,
            fillStyle,
          ]}
        />
      </View>
      {showPercentEnd && (
        <AppText variant="caption" style={styles.percentEnd}>
          {clamped}%
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 8, width: '100%' },
  track: { flex: 1, overflow: 'hidden' },
  fill: { backgroundColor: Colors.secondary },
  percentEnd: {
    fontFamily: Fonts.sans.semiBold,
    color: Colors.secondary,
    minWidth: 32,
    textAlign: 'right',
  },
});

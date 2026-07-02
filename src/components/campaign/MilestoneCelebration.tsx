import { Modal, Pressable, Share, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';

import { AppText } from '@/components/shared/AppText';
import { ActionButton } from '@/components/shared/ActionButton';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { campaignShareMessage } from '@/lib/format';
import { getMilestoneCopy } from '@/lib/engagement';

type MilestoneCelebrationProps = {
  visible: boolean;
  percent: number;
  campaignTitle: string;
  campaignId: string;
  onClose: () => void;
};

export function MilestoneCelebration({
  visible,
  percent,
  campaignTitle,
  campaignId,
  onClose,
}: MilestoneCelebrationProps) {
  const scale = useSharedValue(0.8);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      scale.value = withSequence(
        withTiming(1.05, { duration: 300 }),
        withTiming(1, { duration: 150 }),
      );
      opacity.value = withRepeat(withTiming(1, { duration: 800 }), -1, true);
    } else {
      scale.value = 0.8;
      opacity.value = 0;
    }
  }, [visible, scale, opacity]);

  const emojiStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: 0.6 + opacity.value * 0.4,
  }));

  async function handleShare() {
    await Share.share({
      message: campaignShareMessage(campaignTitle, campaignId),
    });
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
          <Animated.Text style={[styles.emoji, emojiStyle]}>🎉</Animated.Text>
          <AppText variant="title" style={styles.title}>
            Milestone reached!
          </AppText>
          <AppText variant="body" style={[styles.body, { textAlign: 'center' }]}>
            {getMilestoneCopy(percent, campaignTitle)}
          </AppText>
          <View style={styles.actions}>
            <ActionButton label="Share the news" onPress={handleShare} />
            <ActionButton label="Continue" variant="secondary" onPress={onClose} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    padding: Spacing.xxl,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
    gap: Spacing.md,
  },
  emoji: { fontSize: 56 },
  title: { color: Colors.primary, textAlign: 'center' },
  body: { color: Colors.text, textAlign: 'center' },
  actions: { width: '100%', gap: Spacing.sm, marginTop: Spacing.sm },
});

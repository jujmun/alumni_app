import { Pressable, Share, StyleSheet, View } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { LikeButton } from '@/components/feed/LikeButton';
import { AppText } from '@/components/shared/AppText';
import { Colors, Spacing } from '@/constants/theme';
import { useHaptics } from '@/hooks/use-haptics';
import { campaignShareMessage } from '@/lib/format';

type FeedActionRailProps = {
  campaignId: string;
  campaignTitle: string;
  liked: boolean;
  saved: boolean;
  likeCount: number;
  saveCount: number;
  onLike: () => void;
  onSave: () => void;
};

export function FeedActionRail({
  campaignId,
  campaignTitle,
  liked,
  saved,
  likeCount,
  saveCount,
  onLike,
  onSave,
}: FeedActionRailProps) {
  const haptics = useHaptics();

  async function handleShare() {
    await Share.share({ message: campaignShareMessage(campaignTitle, campaignId) });
  }

  function handleSave() {
    haptics.light();
    onSave();
  }

  return (
    <View style={styles.rail}>
      <View style={styles.actionItem}>
        <LikeButton liked={liked} onPress={onLike} size={24} />
        {likeCount > 0 && (
          <AppText variant="caption" bold style={styles.count}>
            {likeCount.toLocaleString()}
          </AppText>
        )}
      </View>

      <Pressable onPress={handleShare} hitSlop={10} style={styles.actionItem}>
        <SymbolView
          name={{ ios: 'paperplane', android: 'send', web: 'send' }}
          size={24}
          tintColor={Colors.text}
        />
      </Pressable>

      <Pressable onPress={handleSave} hitSlop={10} style={styles.actionItem}>
        <SymbolView
          name={{
            ios: saved ? 'bookmark.fill' : 'bookmark',
            android: 'bookmark_border',
            web: 'bookmark_border',
          }}
          size={24}
          tintColor={Colors.text}
        />
        {saveCount > 0 && (
          <AppText variant="caption" bold style={styles.count}>
            {saveCount.toLocaleString()}
          </AppText>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  rail: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.lg,
    paddingLeft: Spacing.md,
    minWidth: 44,
  },
  actionItem: {
    alignItems: 'center',
    gap: 4,
    minWidth: 32,
  },
  count: {
    color: Colors.text,
    fontSize: 11,
    textAlign: 'center',
  },
});

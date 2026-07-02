import { Pressable, StyleSheet, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useRouter, type Href } from 'expo-router';

import { AppText } from '@/components/shared/AppText';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { timeAgo } from '@/lib/format';
import type { Notification } from '@/lib/types';

type NotificationRowProps = {
  notification: Notification;
  onPress: () => void;
};

const ICONS: Record<Notification['type'], string> = {
  donation: 'heart.fill',
  follow: 'person.badge.plus',
  comment: 'bubble.left.fill',
  milestone: 'star.fill',
  save: 'bookmark.fill',
};

export function NotificationRow({ notification, onPress }: NotificationRowProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.row, !notification.read && styles.unread]}>
      <View style={styles.iconWrap}>
        <SymbolView
          name={{ ios: ICONS[notification.type] as 'heart.fill', android: 'notifications', web: 'notifications' }}
          size={18}
          tintColor={Colors.primary}
        />
      </View>
      <View style={styles.content}>
        <AppText variant="caption" bold>
          {notification.title}
        </AppText>
        <AppText variant="caption" muted numberOfLines={2}>
          {notification.body}
        </AppText>
        <AppText variant="caption" muted style={styles.time}>
          {timeAgo(notification.createdAt)}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  unread: { backgroundColor: `${Colors.primary}08` },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flex: 1, gap: 2 },
  time: { marginTop: 4 },
});

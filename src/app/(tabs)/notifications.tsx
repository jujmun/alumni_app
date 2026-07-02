import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';

import { NotificationRow } from '@/components/notifications/NotificationRow';
import { EmptyState, ScreenContainer } from '@/components/shared/EmptyState';
import { AppText } from '@/components/shared/AppText';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { useApp } from '@/lib/app-context';

export default function NotificationsScreen() {
  const router = useRouter();
  const { isLoading, getNotifications, markNotificationRead, markAllNotificationsRead } = useApp();
  const notifications = getNotifications();

  if (isLoading) {
    return (
      <ScreenContainer>
        <View style={styles.loading}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <AppText variant="title" style={styles.heading}>
          Notifications
        </AppText>
        {notifications.some((n) => !n.read) && (
          <Pressable onPress={markAllNotificationsRead}>
            <AppText variant="caption" style={styles.markAll}>
              Mark all read
            </AppText>
          </Pressable>
        )}
      </View>

      <FlatList
        style={styles.listFlex}
        data={notifications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            emoji="🔔"
            title="No notifications"
            message="Activity from your campaigns and followed societies will appear here."
          />
        }
        renderItem={({ item }) => (
          <NotificationRow
            notification={item}
            onPress={() => {
              markNotificationRead(item.id);
              if (item.campaignId) {
                router.push(`/campaign/${item.campaignId}` as Href);
              } else if (item.societyId) {
                router.push(`/society/${item.societyId}` as Href);
              }
            }}
          />
        )}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  heading: { color: Colors.primary },
  markAll: { fontFamily: Fonts.sans.semiBold, color: Colors.primary },
  list: { paddingBottom: Spacing.sm, flexGrow: 1 },
  listFlex: { flex: 1 },
});

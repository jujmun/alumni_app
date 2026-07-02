import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { SymbolView } from 'expo-symbols';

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
      <ScreenContainer tabBarInset={false}>
        <View style={styles.loading}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer tabBarInset={false}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8} style={styles.backBtn}>
          <SymbolView
            name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
            size={22}
            tintColor={Colors.text}
          />
        </Pressable>
        <AppText variant="title" style={styles.heading}>
          Notifications
        </AppText>
        {notifications.some((n) => !n.read) ? (
          <Pressable onPress={markAllNotificationsRead} hitSlop={8}>
            <AppText variant="caption" style={styles.markAll}>
              Mark all read
            </AppText>
          </Pressable>
        ) : (
          <View style={styles.headerSpacer} />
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
    gap: Spacing.sm,
  },
  backBtn: {
    width: 32,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  headerSpacer: { width: 32 },
  heading: { flex: 1, textAlign: 'center', color: Colors.text },
  markAll: { fontFamily: Fonts.sans.semiBold, color: Colors.text, fontSize: 12 },
  list: { paddingBottom: Spacing.sm, flexGrow: 1 },
  listFlex: { flex: 1 },
});

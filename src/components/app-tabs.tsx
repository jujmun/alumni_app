import { View, StyleSheet } from 'react-native';
import { NativeTabs } from 'expo-router/unstable-native-tabs';

import { AppText } from '@/components/shared/AppText';
import { Colors, Fonts } from '@/constants/theme';
import { useApp } from '@/lib/app-context';

function NotificationTabBadge() {
  const unread = useApp().getUnreadCount();
  if (unread <= 0) return null;
  return (
    <View style={styles.badge}>
      <AppText style={styles.badgeText}>{unread > 9 ? '9+' : unread}</AppText>
    </View>
  );
}

export default function AppTabs() {
  return (
    <NativeTabs
      backgroundColor={Colors.background}
      indicatorColor={Colors.background}
      labelVisibilityMode="unlabeled"
      iconColor={{
        default: Colors.textMuted,
        selected: Colors.primary,
      }}>
      <NativeTabs.Trigger name="index" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Label hidden>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="house.fill" md="home" renderingMode="template" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="explore" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Label hidden>Explore</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="magnifyingglass" md="search" renderingMode="template" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="create" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Label hidden>Create</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="plus.circle.fill" md="add_circle" renderingMode="template" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="notifications" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Label hidden>Alerts</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="bell.fill" md="notifications" renderingMode="template" />
        <NotificationTabBadge />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="profile" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Label hidden>Profile</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="person.fill" md="person" renderingMode="template" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: { fontFamily: Fonts.sans.bold, color: Colors.card, fontSize: 10 },
});

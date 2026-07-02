import type { Href } from 'expo-router';
import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import { Pressable, StyleSheet, View } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { BottomTabInset, Colors, MaxContentWidth } from '@/constants/theme';

const TAB_ICONS = {
  index: { ios: 'house.fill', android: 'home', web: 'home' },
  explore: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  create: { ios: 'plus.circle.fill', android: 'add_circle', web: 'add_circle' },
  notifications: { ios: 'bell.fill', android: 'notifications', web: 'notifications' },
  profile: { ios: 'person.fill', android: 'person', web: 'person' },
} as const;

const TAB_LABELS = {
  index: 'Home',
  explore: 'Explore',
  create: 'Create',
  notifications: 'Alerts',
  profile: 'Profile',
} as const;

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="index" href="/" asChild>
            <TabButton tab="index" />
          </TabTrigger>
          <TabTrigger name="explore" href={'/explore' as Href} asChild>
            <TabButton tab="explore" />
          </TabTrigger>
          <TabTrigger name="create" href={'/create' as Href} asChild>
            <TabButton tab="create" />
          </TabTrigger>
          <TabTrigger name="notifications" href={'/notifications' as Href} asChild>
            <TabButton tab="notifications" />
          </TabTrigger>
          <TabTrigger name="profile" href={'/profile' as Href} asChild>
            <TabButton tab="profile" />
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

function TabButton({
  tab,
  isFocused,
  ...props
}: TabTriggerSlotProps & { tab: keyof typeof TAB_ICONS }) {
  const icon = TAB_ICONS[tab];

  return (
    <Pressable
      {...props}
      accessibilityLabel={TAB_LABELS[tab]}
      style={({ pressed }) => [styles.tabBtn, pressed && styles.pressed]}>
      <SymbolView
        name={icon}
        size={24}
        tintColor={isFocused ? Colors.primary : Colors.textMuted}
      />
    </Pressable>
  );
}

function CustomTabList(props: TabListProps) {
  return (
    <View {...props} style={styles.tabList}>
      <View style={styles.inner}>{props.children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabList: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    paddingBottom: BottomTabInset,
    paddingTop: 8,
    backgroundColor: Colors.card,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    alignItems: 'center',
  },
  inner: {
    flexDirection: 'row',
    maxWidth: MaxContentWidth,
    width: '100%',
    justifyContent: 'space-around',
  },
  tabBtn: { flex: 1, alignItems: 'center', paddingVertical: 10 },
  pressed: { opacity: 0.7 },
});

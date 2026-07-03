import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useRouter, type Href } from 'expo-router';

import { PerspectiveSwitcher, PerspectiveTrigger } from '@/components/feed/PerspectiveSwitcher';
import { AppText } from '@/components/shared/AppText';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { useApp } from '@/lib/app-context';

export function FeedHeader({ overlay = false }: { overlay?: boolean }) {
  const router = useRouter();
  const { getUnreadCount, perspective } = useApp();
  const unread = getUnreadCount();
  const showCreate = perspective !== 'college';
  const [switcherOpen, setSwitcherOpen] = useState(false);

  return (
    <>
      <View style={[styles.bar, overlay && styles.barOverlay]}>
        {showCreate ? (
          <Pressable onPress={() => router.push('/create' as Href)} hitSlop={12} style={styles.side}>
            <SymbolView
              name={{ ios: 'plus', android: 'add', web: 'add' }}
              size={26}
              tintColor={Colors.text}
            />
          </Pressable>
        ) : (
          <View style={styles.side} />
        )}

        <View style={styles.center}>
          <PerspectiveTrigger onPress={() => setSwitcherOpen(true)} />
        </View>

        <View style={styles.sideRight}>
        <Pressable onPress={() => router.push('/explore' as Href)} hitSlop={8} style={styles.iconBtn}>
          <SymbolView
            name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
            size={24}
            tintColor={Colors.text}
          />
        </Pressable>
        <Pressable onPress={() => router.push('/notifications' as Href)} hitSlop={8} style={styles.iconBtn}>
          <View style={styles.bellWrap}>
            <SymbolView
              name={{ ios: 'bell', android: 'notifications_none', web: 'notifications_none' }}
              size={24}
              tintColor={Colors.text}
            />
            {unread > 0 && (
              <View style={styles.badge}>
                <AppText style={styles.badgeText}>{unread > 9 ? '9+' : unread}</AppText>
              </View>
            )}
          </View>
        </Pressable>
        </View>
      </View>

      <PerspectiveSwitcher visible={switcherOpen} onClose={() => setSwitcherOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.background,
  },
  barOverlay: {
    borderBottomWidth: 0,
    backgroundColor: 'transparent',
  },
  side: { width: 64, alignItems: 'flex-start' },
  sideRight: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: Spacing.md,
    minWidth: 64,
  },
  iconBtn: { alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center' },
  bellWrap: { position: 'relative' },
  badge: {
    position: 'absolute',
    top: -6,
    right: -10,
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

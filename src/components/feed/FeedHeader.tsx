import { Pressable, StyleSheet, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useRouter, type Href } from 'expo-router';

import { AppText } from '@/components/shared/AppText';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { useApp } from '@/lib/app-context';

export function FeedHeader() {
  const router = useRouter();
  const { getUnreadCount } = useApp();
  const unread = getUnreadCount();

  return (
    <View style={styles.bar}>
      <Pressable onPress={() => router.push('/create' as Href)} hitSlop={12} style={styles.side}>
        <SymbolView
          name={{ ios: 'plus', android: 'add', web: 'add' }}
          size={26}
          tintColor={Colors.text}
        />
      </Pressable>

      <View style={styles.center}>
        <AppText style={styles.logo}>Alma Matter</AppText>
        <SymbolView
          name={{ ios: 'chevron.down', android: 'arrow_drop_down', web: 'arrow_drop_down' }}
          size={14}
          tintColor={Colors.text}
        />
      </View>

      <View style={styles.sideRight}>
        <Pressable onPress={() => router.push('/notifications' as Href)} hitSlop={8}>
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
  side: { width: 64, alignItems: 'flex-start' },
  sideRight: { width: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' },
  center: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  logo: { fontFamily: Fonts.display.bold, fontSize: 22, color: Colors.primary, letterSpacing: -0.5 },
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

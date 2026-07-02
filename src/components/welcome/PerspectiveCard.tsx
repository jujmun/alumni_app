import { Pressable, StyleSheet, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import type { SymbolViewProps } from 'expo-symbols';

import { AppText } from '@/components/shared/AppText';
import { Colors, Fonts, Radius, Spacing, cardShadow } from '@/constants/theme';
import type { AppPerspective } from '@/lib/types';

type PerspectiveCardProps = {
  perspective: AppPerspective;
  title: string;
  description: string;
  icon: SymbolViewProps['name'];
  onPress: () => void;
  disabled?: boolean;
};

export function PerspectiveCard({
  title,
  description,
  icon,
  onPress,
  disabled,
}: PerspectiveCardProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.card, pressed && styles.pressed, disabled && styles.disabled]}>
      <View style={styles.iconWrap}>
        <SymbolView name={icon} size={28} tintColor={Colors.primary} />
      </View>
      <View style={styles.text}>
        <AppText variant="subtitle" style={styles.title}>
          {title}
        </AppText>
        <AppText variant="body" muted style={styles.description}>
          {description}
        </AppText>
      </View>
      <SymbolView
        name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
        size={18}
        tintColor={Colors.textMuted}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    ...cardShadow,
  },
  pressed: { opacity: 0.92 },
  disabled: { opacity: 0.6 },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: Radius.md,
    backgroundColor: `${Colors.primary}14`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 4 },
  title: { fontFamily: Fonts.display.semiBold, color: Colors.primary },
  description: { lineHeight: 20 },
});

import { Pressable, StyleSheet, type ViewStyle } from 'react-native';

import { AppText } from '@/components/shared/AppText';
import { Colors, Radius } from '@/constants/theme';

type ActionButtonProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  style?: ViewStyle;
  compact?: boolean;
};

export function ActionButton({
  label,
  onPress,
  variant = 'primary',
  style,
  compact,
}: ActionButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        compact && styles.compact,
        variant === 'primary' && styles.primary,
        variant === 'secondary' && styles.secondary,
        variant === 'ghost' && styles.ghost,
        pressed && styles.pressed,
        style,
      ]}>
      <AppText
        style={[
          styles.label,
          variant === 'primary' && styles.primaryLabel,
          variant === 'secondary' && styles.secondaryLabel,
          variant === 'ghost' && styles.ghostLabel,
          compact && styles.compactLabel,
        ]}
        bold>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  compact: { paddingVertical: 10, paddingHorizontal: 14, minHeight: 40 },
  primary: { backgroundColor: Colors.accent },
  secondary: { backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border },
  ghost: { backgroundColor: 'transparent' },
  pressed: { opacity: 0.85 },
  label: { fontSize: 15 },
  primaryLabel: { color: Colors.card },
  secondaryLabel: { color: Colors.primary },
  ghostLabel: { color: Colors.text },
  compactLabel: { fontSize: 13 },
});

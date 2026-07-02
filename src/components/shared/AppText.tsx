import { StyleSheet, Text, type TextProps } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';

type AppTextProps = TextProps & {
  variant?: 'title' | 'subtitle' | 'body' | 'caption' | 'label';
  color?: string;
  muted?: boolean;
  bold?: boolean;
};

export function AppText({
  style,
  variant = 'body',
  color,
  muted,
  bold,
  ...props
}: AppTextProps) {
  const textColor = color ?? (muted ? Colors.textMuted : Colors.text);

  return (
    <Text
      style={[
        styles.base,
        { color: textColor },
        variant === 'title' && styles.title,
        variant === 'subtitle' && styles.subtitle,
        variant === 'body' && styles.body,
        variant === 'caption' && styles.caption,
        variant === 'label' && styles.label,
        bold && styles.bold,
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  base: { fontFamily: Fonts.sans.regular },
  title: { fontFamily: Fonts.display.bold, fontSize: 22, lineHeight: 28 },
  subtitle: { fontFamily: Fonts.display.semiBold, fontSize: 17, lineHeight: 24 },
  body: { fontFamily: Fonts.sans.regular, fontSize: 15, lineHeight: 22 },
  caption: { fontFamily: Fonts.sans.regular, fontSize: 13, lineHeight: 18 },
  label: {
    fontFamily: Fonts.sans.semiBold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  bold: { fontFamily: Fonts.sans.semiBold },
});

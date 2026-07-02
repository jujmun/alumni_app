import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { AppText } from '@/components/shared/AppText';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';

type FormFieldProps = TextInputProps & {
  label: string;
  error?: string;
};

export function FormField({ label, error, style, ...props }: FormFieldProps) {
  return (
    <View style={styles.wrap}>
      <AppText variant="label" muted style={styles.label}>
        {label}
      </AppText>
      <TextInput
        style={[styles.input, props.multiline && styles.multiline, style]}
        placeholderTextColor={Colors.textMuted}
        {...props}
      />
      {error ? <AppText style={styles.error}>{error}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: Spacing.xl },
  label: { marginBottom: Spacing.md },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md + 2,
    fontFamily: Fonts.sans.regular,
    fontSize: 16,
    lineHeight: 22,
    color: Colors.text,
    backgroundColor: Colors.card,
  },
  multiline: { minHeight: 120, paddingTop: Spacing.md + 2, textAlignVertical: 'top' },
  error: { color: Colors.error, fontSize: 13, marginTop: Spacing.sm, lineHeight: 18 },
});

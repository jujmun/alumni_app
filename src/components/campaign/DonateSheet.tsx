import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { AppText } from '@/components/shared/AppText';
import { ActionButton } from '@/components/shared/ActionButton';
import { Colors, Fonts, Radius } from '@/constants/theme';
import { useHaptics } from '@/hooks/use-haptics';
import { formatCurrency } from '@/lib/format';

const PRESETS = [10, 25, 50, 100, 250];

type DonateSheetProps = {
  visible: boolean;
  campaignTitle: string;
  defaultDonorName?: string;
  initialAmount?: number | null;
  onClose: () => void;
  onSubmit: (params: { amount: number; donorName: string; message?: string }) => void;
};

export function DonateSheet({
  visible,
  campaignTitle,
  defaultDonorName = '',
  initialAmount = 25,
  onClose,
  onSubmit,
}: DonateSheetProps) {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(initialAmount ?? 25);
  const [customAmount, setCustomAmount] = useState('');
  const [donorName, setDonorName] = useState(defaultDonorName);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const haptics = useHaptics();

  useEffect(() => {
    if (visible) {
      setSelectedAmount(initialAmount ?? 25);
      setCustomAmount('');
      setDonorName(defaultDonorName);
      setMessage('');
      setError('');
    }
  }, [visible, initialAmount, defaultDonorName]);

  const resolvedAmount = customAmount ? parseFloat(customAmount) : (selectedAmount ?? 0);

  function handleClose() {
    onClose();
  }

  function handleSubmit() {
    const amount = customAmount ? parseFloat(customAmount) : (selectedAmount ?? 0);
    if (!amount || amount <= 0 || isNaN(amount)) {
      setError('Enter a valid amount.');
      return;
    }
    if (!donorName.trim()) {
      setError('Enter your name.');
      return;
    }
    setError('');
    haptics.success();
    onSubmit({ amount, donorName: donorName.trim(), message: message.trim() || undefined });
  }

  function selectPreset(amt: number) {
    haptics.selection();
    setSelectedAmount(amt);
    setCustomAmount('');
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
      <Pressable style={styles.overlay} onPress={handleClose}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
            <View style={styles.handle} />
            <AppText variant="subtitle" style={styles.title}>
              Support this cause
            </AppText>
            <AppText variant="caption" muted numberOfLines={2}>
              {campaignTitle}
            </AppText>

            <ScrollView keyboardShouldPersistTaps="handled" style={styles.scroll}>
              <View style={styles.presets}>
                {PRESETS.map((amt) => (
                  <Pressable
                    key={amt}
                    onPress={() => selectPreset(amt)}
                    style={[
                      styles.preset,
                      selectedAmount === amt && !customAmount && styles.presetActive,
                    ]}>
                    <AppText
                      bold
                      style={[
                        styles.presetText,
                        selectedAmount === amt && !customAmount && styles.presetTextActive,
                      ]}>
                      £{amt}
                    </AppText>
                  </Pressable>
                ))}
              </View>

              <TextInput
                style={styles.input}
                placeholder="Custom amount"
                placeholderTextColor={Colors.textMuted}
                keyboardType="decimal-pad"
                value={customAmount}
                onChangeText={(t) => {
                  setCustomAmount(t);
                  setSelectedAmount(null);
                }}
              />
              <TextInput
                style={styles.input}
                placeholder="Your name"
                placeholderTextColor={Colors.textMuted}
                value={donorName}
                onChangeText={setDonorName}
              />
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Message (optional)"
                placeholderTextColor={Colors.textMuted}
                value={message}
                onChangeText={setMessage}
                multiline
              />
              {error ? <AppText style={styles.error}>{error}</AppText> : null}
            </ScrollView>

            <ActionButton
              label={`Give ${formatCurrency(resolvedAmount > 0 ? resolvedAmount : 0)}`}
              onPress={handleSubmit}
            />
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.card,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: 20,
    paddingBottom: 32,
    maxHeight: '85%',
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: { color: Colors.primary, marginBottom: 4 },
  scroll: { marginVertical: 12 },
  presets: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  preset: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  presetActive: { backgroundColor: Colors.accent, borderColor: Colors.accentDark },
  presetText: { color: Colors.primary },
  presetTextActive: { color: Colors.card },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: 12,
    marginBottom: 10,
    fontFamily: Fonts.sans.regular,
    fontSize: 15,
    color: Colors.text,
    backgroundColor: Colors.background,
  },
  textArea: { minHeight: 72, textAlignVertical: 'top' },
  error: { color: Colors.error, fontSize: 13, marginBottom: 8 },
});

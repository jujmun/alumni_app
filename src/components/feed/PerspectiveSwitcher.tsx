import { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useRouter } from 'expo-router';

import { AppText } from '@/components/shared/AppText';
import { Colors, Fonts, Radius, Spacing, cardShadow } from '@/constants/theme';
import { PERSPECTIVE_OPTIONS } from '@/lib/perspectives';
import { PERSPECTIVE_LABELS } from '@/lib/seed-data';
import { useApp } from '@/lib/app-context';
import type { AppPerspective } from '@/lib/types';

type PerspectiveSwitcherProps = {
  visible: boolean;
  onClose: () => void;
};

export function PerspectiveSwitcher({ visible, onClose }: PerspectiveSwitcherProps) {
  const router = useRouter();
  const { perspective, setPerspective } = useApp();
  const [switching, setSwitching] = useState<AppPerspective | null>(null);

  async function handleSelect(next: AppPerspective) {
    if (next === perspective || switching) return;
    setSwitching(next);
    try {
      await setPerspective(next);
      onClose();
      router.replace('/');
    } finally {
      setSwitching(null);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <AppText variant="subtitle" style={styles.title}>
            Switch view
          </AppText>
          <AppText variant="caption" muted style={styles.subtitle}>
            Explore Alma Matter from a different perspective
          </AppText>

          <View style={styles.options}>
            {PERSPECTIVE_OPTIONS.map((option) => {
              const selected = perspective === option.perspective;
              const loading = switching === option.perspective;

              return (
                <Pressable
                  key={option.perspective}
                  disabled={!!switching}
                  onPress={() => handleSelect(option.perspective)}
                  style={({ pressed }) => [
                    styles.option,
                    selected && styles.optionSelected,
                    pressed && styles.optionPressed,
                  ]}>
                  <View style={[styles.iconWrap, selected && styles.iconWrapSelected]}>
                    {loading ? (
                      <ActivityIndicator color={Colors.primary} size="small" />
                    ) : (
                      <SymbolView
                        name={option.icon}
                        size={22}
                        tintColor={selected ? Colors.primary : Colors.textMuted}
                      />
                    )}
                  </View>
                  <View style={styles.optionText}>
                    <AppText variant="body" bold={selected} style={selected ? styles.optionTitleSelected : undefined}>
                      {option.title}
                    </AppText>
                    <AppText variant="caption" muted numberOfLines={2}>
                      {option.description}
                    </AppText>
                  </View>
                  {selected && (
                    <SymbolView
                      name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
                      size={20}
                      tintColor={Colors.primary}
                    />
                  )}
                </Pressable>
              );
            })}
          </View>

          <Pressable onPress={onClose} style={styles.cancelBtn}>
            <AppText variant="body" muted>
              Cancel
            </AppText>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

type PerspectiveTriggerProps = {
  onPress: () => void;
};

export function PerspectiveTrigger({ onPress }: PerspectiveTriggerProps) {
  const { perspective } = useApp();
  const perspectiveLabel = perspective ? PERSPECTIVE_LABELS[perspective] : null;

  if (!perspectiveLabel) return null;

  return (
    <Pressable onPress={onPress} hitSlop={8} style={({ pressed }) => [styles.trigger, pressed && styles.triggerPressed]}>
      <AppText style={styles.logo}>Alma Matter</AppText>
      <View style={styles.triggerRow}>
        <AppText variant="caption" muted style={styles.perspectiveLabel}>
          {perspectiveLabel}
        </AppText>
        <SymbolView
          name={{ ios: 'chevron.down', android: 'arrow_drop_down', web: 'arrow_drop_down' }}
          size={14}
          tintColor={Colors.textMuted}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  sheet: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: Spacing.sm,
    ...cardShadow,
  },
  title: { color: Colors.primary, textAlign: 'center' },
  subtitle: { textAlign: 'center', marginBottom: Spacing.sm },
  options: { gap: Spacing.sm },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  optionSelected: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}10`,
  },
  optionPressed: { opacity: 0.9 },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapSelected: { backgroundColor: `${Colors.primary}18` },
  optionText: { flex: 1, gap: 2 },
  optionTitleSelected: { color: Colors.primary },
  cancelBtn: { alignItems: 'center', paddingTop: Spacing.sm },
  trigger: { alignItems: 'center', gap: 2 },
  triggerPressed: { opacity: 0.75 },
  triggerRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  perspectiveLabel: { fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.4 },
  logo: { fontFamily: Fonts.display.bold, fontSize: 22, color: Colors.primary, letterSpacing: -0.5 },
});

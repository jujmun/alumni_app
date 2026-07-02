import { Animated, StyleSheet } from 'react-native';
import { useEffect, useRef } from 'react';

import { AppText } from '@/components/shared/AppText';
import { Colors, Fonts, Radius } from '@/constants/theme';

type ToastProps = {
  message: string | null;
  onHide: () => void;
};

export function Toast({ message, onHide }: ToastProps) {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!message) return;
    Animated.sequence([
      Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(2200),
      Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start(() => onHide());
  }, [message, onHide, opacity]);

  if (!message) return null;

  return (
    <Animated.View style={[styles.toast, { opacity }]}>
      <AppText style={styles.text}>{message}</AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    bottom: 100,
    alignSelf: 'center',
    backgroundColor: Colors.secondary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: Radius.full,
    zIndex: 999,
    maxWidth: 320,
  },
  text: { fontFamily: Fonts.sans.medium, color: Colors.card, textAlign: 'center', fontSize: 14 },
});

import { Pressable } from 'react-native';
import { SymbolView } from 'expo-symbols';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { useEffect } from 'react';

import { Colors } from '@/constants/theme';
import { useHaptics } from '@/hooks/use-haptics';

type LikeButtonProps = {
  liked: boolean;
  onPress: () => void;
  size?: number;
};

export function LikeButton({ liked, onPress, size = 26 }: LikeButtonProps) {
  const scale = useSharedValue(1);
  const haptics = useHaptics();

  useEffect(() => {
    if (liked) {
      scale.value = withSequence(
        withSpring(1.35, { damping: 6, stiffness: 400 }),
        withSpring(1, { damping: 8, stiffness: 300 }),
      );
    }
  }, [liked, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  function handlePress() {
    haptics.light();
    onPress();
  }

  return (
    <Pressable onPress={handlePress} hitSlop={10}>
      <Animated.View style={animatedStyle}>
        <SymbolView
          name={{ ios: liked ? 'heart.fill' : 'heart', android: 'favorite', web: 'favorite' }}
          size={size}
          tintColor={liked ? Colors.accent : Colors.text}
        />
      </Animated.View>
    </Pressable>
  );
}

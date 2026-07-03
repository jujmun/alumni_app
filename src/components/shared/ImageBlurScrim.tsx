import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

type ImageBlurScrimProps = {
  style?: StyleProp<ViewStyle>;
  intensity?: number;
};

export function ImageBlurScrim({ style, intensity = 55 }: ImageBlurScrimProps) {
  const strength = Math.min(1, Math.max(0.35, intensity / 100));

  return (
    <View style={[styles.scrim, style]} pointerEvents="none">
      <LinearGradient
        colors={[
          `rgba(255,248,241,${0.55 * strength + 0.2})`,
          `rgba(255,248,241,${0.18 * strength + 0.04})`,
        ]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  scrim: {
    overflow: 'hidden',
    backgroundColor: 'rgba(255,248,241,0.45)',
  },
});

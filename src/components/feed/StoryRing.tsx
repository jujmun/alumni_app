import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { RemoteImage } from '@/components/shared/RemoteImage';
import { Colors, Radius } from '@/constants/theme';

const STORY_WIDTH = 72;
const STORY_HEIGHT = 96;
const BORDER = 2.5;

type StoryRingProps = {
  name: string;
  imageUrl?: string;
  seen: boolean;
  width?: number;
  height?: number;
};

export function StoryRing({
  name,
  imageUrl,
  seen,
  width = STORY_WIDTH,
  height = STORY_HEIGHT,
}: StoryRingProps) {
  const innerWidth = width - BORDER * 2;
  const innerHeight = height - BORDER * 2;
  const innerRadius = Radius.md - 1;

  const image = (
    <RemoteImage
      uri={imageUrl}
      fallbackSeed={name}
      style={{ width: innerWidth, height: innerHeight, borderRadius: innerRadius }}
      contentFit="cover"
    />
  );

  if (seen) {
    return (
      <View style={[styles.seenRing, { width, height, borderRadius: Radius.md }]}>
        <View style={[styles.inner, { width: innerWidth, height: innerHeight, borderRadius: innerRadius }]}>
          {image}
        </View>
      </View>
    );
  }

  return (
    <LinearGradient
      colors={[Colors.primary, Colors.accent]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.gradientRing, { width, height, borderRadius: Radius.md }]}>
      <View style={[styles.inner, { width: innerWidth, height: innerHeight, borderRadius: innerRadius }]}>
        {image}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradientRing: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  seenRing: {
    borderWidth: BORDER,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.card,
  },
  inner: {
    overflow: 'hidden',
    backgroundColor: Colors.card,
  },
});

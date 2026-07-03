import { useRef, useState } from 'react';
import {
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { RemoteImage } from '@/components/shared/RemoteImage';
import { Colors, Gradients } from '@/constants/theme';

type MediaCarouselProps = {
  images: string[];
  height?: number;
  fill?: boolean;
  fallbackSeed?: string;
  bottomFade?: boolean;
  onImagePress?: () => void;
};

export function MediaCarousel({
  images,
  height = 280,
  fill,
  fallbackSeed = 'campaign',
  bottomFade = false,
  onImagePress,
}: MediaCarouselProps) {
  const [index, setIndex] = useState(0);
  const width = Dimensions.get('window').width;
  const scrollRef = useRef<ScrollView>(null);

  const validImages = images.filter(Boolean);
  if (!validImages.length) {
    return (
      <View style={[fill ? styles.fill : { height }, styles.empty]}>
        <RemoteImage
          uri={null}
          fallbackSeed={fallbackSeed}
          style={{ width, height: fill ? ('100%' as const) : height }}
          label="Campaign photo"
        />
        {bottomFade && (
          <LinearGradient
            colors={[...Gradients.imageFade]}
            start={Gradients.verticalStart}
            end={Gradients.verticalEnd}
            pointerEvents="none"
            style={styles.bottomFade}
          />
        )}
      </View>
    );
  }

  const containerStyle: StyleProp<ViewStyle> = fill ? styles.fill : { height };
  const imageHeight = fill ? ('100%' as const) : height;

  return (
    <View style={containerStyle}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        nestedScrollEnabled
        directionalLockEnabled
        decelerationRate="fast"
        disableIntervalMomentum
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        style={fill ? styles.fill : undefined}
        onMomentumScrollEnd={(e) => {
          const i = Math.round(e.nativeEvent.contentOffset.x / width);
          setIndex(i);
        }}>
        {validImages.map((uri, i) => {
          const slide = (
            <RemoteImage
              uri={uri}
              fallbackSeed={`${fallbackSeed}-${i}`}
              style={{ width, height: imageHeight }}
              contentFit="cover"
            />
          );

          return onImagePress ? (
            <Pressable key={`${uri}-${i}`} onPress={onImagePress} style={{ width }}>
              {slide}
            </Pressable>
          ) : (
            <View key={`${uri}-${i}`} style={{ width }}>
              {slide}
            </View>
          );
        })}
      </ScrollView>
      {bottomFade && (
        <LinearGradient
          colors={[...Gradients.imageFade]}
          start={Gradients.verticalStart}
          end={Gradients.verticalEnd}
          pointerEvents="none"
          style={styles.bottomFade}
        />
      )}
      {validImages.length > 1 && (
        <View style={styles.dots}>
          {validImages.map((_, i) => (
            <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  empty: { backgroundColor: Colors.background },
  bottomFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: Gradients.imageFadeHeight,
    zIndex: 1,
  },
  dots: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 6,
    zIndex: 2,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  dotActive: { backgroundColor: Colors.card, width: 18 },
});

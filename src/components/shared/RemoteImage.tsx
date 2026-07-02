import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image, type ImageContentFit, type ImageStyle } from 'expo-image';

import { AppText } from '@/components/shared/AppText';
import { Colors } from '@/constants/theme';
import { picsumFallback } from '@/lib/sample-images';

type RemoteImageProps = {
  uri?: string | null;
  fallbackSeed: string;
  style?: StyleProp<ImageStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  contentFit?: ImageContentFit;
  label?: string;
};

export function RemoteImage({
  uri,
  fallbackSeed,
  style,
  containerStyle,
  contentFit = 'cover',
  label,
}: RemoteImageProps) {
  const [sourceUri, setSourceUri] = useState(uri ?? picsumFallback(fallbackSeed));
  const [loaded, setLoaded] = useState(false);
  const [exhausted, setExhausted] = useState(false);

  useEffect(() => {
    setSourceUri(uri ?? picsumFallback(fallbackSeed));
    setLoaded(false);
    setExhausted(false);
  }, [uri, fallbackSeed]);

  function handleError() {
    if (!exhausted && uri) {
      setSourceUri(picsumFallback(fallbackSeed));
      setLoaded(false);
      setExhausted(true);
      return;
    }
    setLoaded(true);
  }

  return (
    <View style={[styles.wrap, containerStyle]}>
      {!loaded && (
        <View style={[styles.placeholder, style]}>
          <ActivityIndicator color={Colors.primary} size="small" />
          {label ? (
            <AppText variant="caption" muted style={styles.label}>
              {label}
            </AppText>
          ) : null}
        </View>
      )}
      <Image
        source={{ uri: sourceUri }}
        style={[style, !loaded && styles.hidden]}
        contentFit={contentFit}
        transition={200}
        onLoad={() => setLoaded(true)}
        onError={handleError}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { overflow: 'hidden', backgroundColor: Colors.border },
  placeholder: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
    gap: 8,
  },
  label: { fontSize: 11, textAlign: 'center', paddingHorizontal: 12 },
  hidden: { opacity: 0 },
});

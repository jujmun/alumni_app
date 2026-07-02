import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/shared/AppText';
import { Colors, Radius } from '@/constants/theme';

type AvatarProps = {
  name: string;
  imageUrl?: string;
  size?: number;
};

export function Avatar({ name, imageUrl, size = 40 }: AvatarProps) {
  const initial = name.charAt(0).toUpperCase();
  const [failed, setFailed] = useState(false);

  if (imageUrl && !failed) {
    return (
      <Image
        source={{ uri: imageUrl }}
        style={[styles.image, { width: size, height: size, borderRadius: size / 2 }]}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <View style={[styles.fallback, { width: size, height: size, borderRadius: size / 2 }]}>
      <AppText style={[styles.initial, { fontSize: size * 0.4 }]} bold>
        {initial}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  image: { backgroundColor: Colors.border },
  fallback: {
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: { color: Colors.card },
});

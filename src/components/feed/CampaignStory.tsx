import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/shared/AppText';
import { Colors, Fonts, Spacing } from '@/constants/theme';

type CampaignStoryProps = {
  title: string;
  shortDescription: string;
};

export function CampaignStory({ title, shortDescription }: CampaignStoryProps) {
  return (
    <View style={styles.wrap}>
      <AppText style={styles.title}>{title}</AppText>
      <AppText variant="body" muted style={styles.description}>
        {shortDescription}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.xs },
  title: {
    fontFamily: Fonts.display.semiBold,
    fontSize: 18,
    lineHeight: 24,
    color: Colors.text,
  },
  description: { lineHeight: 20, fontSize: 15 },
});

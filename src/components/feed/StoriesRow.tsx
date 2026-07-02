import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { StoryRing } from '@/components/feed/StoryRing';
import { StoryViewer } from '@/components/feed/StoryViewer';
import { AppText } from '@/components/shared/AppText';
import { Colors, Spacing } from '@/constants/theme';
import type { Society, Story } from '@/lib/types';

type StoriesRowProps = {
  stories: Story[];
  getSocietyById: (id: string) => Society | undefined;
  isStoryViewed: (storyId: string) => boolean;
  onMarkViewed: (storyId: string) => void;
};

export function StoriesRow({
  stories,
  getSocietyById,
  isStoryViewed,
  onMarkViewed,
}: StoriesRowProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (stories.length === 0) return null;

  function openStory(index: number) {
    const id = stories[index]?.id;
    if (id) onMarkViewed(id);
    setActiveIndex(index);
  }

  function societyLabel(name: string): string {
    const first = name.split(' ')[0] ?? name;
    return first.length > 10 ? `${first.slice(0, 9)}…` : first;
  }

  return (
    <>
      <View style={styles.wrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scroll}>
          {stories.map((story, index) => {
            const society = getSocietyById(story.societyId);
            const name = society?.name ?? 'Society';
            const seen = isStoryViewed(story.id);
            return (
              <Pressable
                key={story.id}
                style={styles.story}
                onPress={() => openStory(index)}>
                <StoryRing
                  name={name}
                  imageUrl={society?.imageUrl}
                  seen={seen}
                />
                <AppText variant="caption" numberOfLines={2} style={styles.label}>
                  {societyLabel(name)}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <StoryViewer
        stories={stories}
        initialStoryIndex={activeIndex ?? 0}
        visible={activeIndex !== null}
        onClose={() => setActiveIndex(null)}
        getSocietyById={getSocietyById}
        onMarkViewed={onMarkViewed}
      />
    </>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.background,
    paddingVertical: Spacing.sm,
  },
  scroll: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.md,
    alignItems: 'flex-start',
  },
  story: { width: 72, alignItems: 'center', gap: 6 },
  label: { fontSize: 10, textAlign: 'center', color: Colors.text },
});

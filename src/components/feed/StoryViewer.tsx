import { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, type Href } from 'expo-router';

import { AppText } from '@/components/shared/AppText';
import { RemoteImage } from '@/components/shared/RemoteImage';
import { ActionButton } from '@/components/shared/ActionButton';
import { Avatar } from '@/components/shared/Avatar';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { timeAgo } from '@/lib/format';
import type { Society, Story } from '@/lib/types';

const SLIDE_DURATION_MS = 5000;
const TICK_MS = 120;

type StoryViewerProps = {
  stories: Story[];
  initialStoryIndex: number;
  visible: boolean;
  onClose: () => void;
  getSocietyById: (id: string) => Society | undefined;
  onMarkViewed: (storyId: string) => void;
};

export function StoryViewer({
  stories,
  initialStoryIndex,
  visible,
  onClose,
  getSocietyById,
  onMarkViewed,
}: StoryViewerProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [storyIndex, setStoryIndex] = useState(initialStoryIndex);
  const [slideIndex, setSlideIndex] = useState(0);
  const [stepProgress, setStepProgress] = useState(0);

  const storyIndexRef = useRef(storyIndex);
  const slideIndexRef = useRef(slideIndex);
  storyIndexRef.current = storyIndex;
  slideIndexRef.current = slideIndex;

  const story = stories[storyIndex];
  const slides = story?.slides ?? [];
  const slide = slides[slideIndex];
  const society = story ? getSocietyById(story.societyId) : undefined;

  useEffect(() => {
    if (!visible) return;
    setStoryIndex(initialStoryIndex);
    setSlideIndex(0);
    setStepProgress(0);
  }, [visible, initialStoryIndex]);

  useEffect(() => {
    if (!visible || !story) return;
    onMarkViewed(story.id);
  }, [visible, story?.id, onMarkViewed]);

  const advanceSlide = useCallback(() => {
    const currentStory = stories[storyIndexRef.current];
    if (!currentStory) return;

    if (slideIndexRef.current < currentStory.slides.length - 1) {
      setSlideIndex((i) => i + 1);
      setStepProgress(0);
      return;
    }

    if (storyIndexRef.current < stories.length - 1) {
      const nextStory = stories[storyIndexRef.current + 1];
      onMarkViewed(nextStory.id);
      setStoryIndex((i) => i + 1);
      setSlideIndex(0);
      setStepProgress(0);
      return;
    }

    onClose();
  }, [stories, onMarkViewed, onClose]);

  useEffect(() => {
    if (!visible || !slide) return;
    setStepProgress(0);
    const increment = TICK_MS / SLIDE_DURATION_MS;
    const interval = setInterval(() => {
      setStepProgress((prev) => {
        const next = prev + increment;
        if (next >= 1) {
          advanceSlide();
          return 0;
        }
        return next;
      });
    }, TICK_MS);
    return () => clearInterval(interval);
  }, [visible, storyIndex, slideIndex, slide?.id, advanceSlide]);

  function goBack() {
    if (slideIndex > 0) {
      setSlideIndex((i) => i - 1);
      setStepProgress(0);
      return;
    }
    if (storyIndex > 0) {
      const prevStory = stories[storyIndex - 1];
      setStoryIndex((i) => i - 1);
      setSlideIndex(prevStory.slides.length - 1);
      setStepProgress(0);
      return;
    }
    setStepProgress(0);
  }

  function goForward() {
    setStepProgress(0);
    advanceSlide();
  }

  if (!visible || !story || !slide) return null;

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.modal}>
        <RemoteImage
          uri={slide.mediaUrl}
          fallbackSeed={slide.id}
          style={styles.storyBg}
          contentFit="cover"
        />
        <View style={styles.scrim} />

        <View style={styles.tapZones} pointerEvents="box-none">
          <Pressable style={styles.leftTap} onPress={goBack} accessibilityRole="button" accessibilityLabel="Previous" />
          <Pressable style={styles.rightTap} onPress={goForward} accessibilityRole="button" accessibilityLabel="Next" />
        </View>

        <View style={[styles.storyTop, { paddingTop: insets.top + 8 }]} pointerEvents="box-none">
          <View style={styles.progressRow}>
            {slides.map((s, index) => {
              const isPast = index < slideIndex;
              const isCurrent = index === slideIndex;
              const fill = isPast ? 1 : isCurrent ? stepProgress : 0;
              return (
                <View key={s.id} style={styles.progressTrack}>
                  <View style={[styles.progressFill, { flex: fill }]} />
                  <View style={{ flex: 1 - fill }} />
                </View>
              );
            })}
          </View>

          <View style={styles.storyMeta}>
            <View style={styles.authorRow}>
              <Avatar
                name={society?.name ?? 'Society'}
                imageUrl={society?.imageUrl}
                size={32}
              />
              <View>
                <AppText style={styles.storySociety}>{society?.name ?? 'Society'}</AppText>
                <AppText variant="caption" style={styles.storyTime}>
                  {timeAgo(story.createdAt)}
                </AppText>
              </View>
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={16}
              accessibilityRole="button"
              accessibilityLabel="Close story"
              style={styles.closeBtn}>
              <AppText style={styles.close}>Close</AppText>
            </Pressable>
          </View>
        </View>

        <View style={[styles.storyContent, { paddingBottom: insets.bottom + 32 }]} pointerEvents="box-none">
          {slide.caption ? (
            <AppText variant="body" style={styles.storyBody}>
              {slide.caption}
            </AppText>
          ) : null}
          <ActionButton
            label="View fundraiser"
            onPress={() => {
              onClose();
              router.push(`/campaign/${story.campaignId}` as Href);
            }}
            style={styles.storyCta}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modal: { flex: 1, backgroundColor: '#000' },
  storyBg: { ...StyleSheet.absoluteFill },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.35)' },
  storyTop: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    zIndex: 2,
    position: 'relative',
  },
  progressRow: { flexDirection: 'row', gap: 4 },
  progressTrack: {
    flex: 1,
    height: 3,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.3)',
    overflow: 'hidden',
    flexDirection: 'row',
  },
  progressFill: {
    backgroundColor: Colors.card,
  },
  storyMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  storySociety: { color: Colors.card, fontSize: 14 },
  storyTime: { color: 'rgba(255,255,255,0.75)', fontSize: 11 },
  closeBtn: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    zIndex: 3,
  },
  close: { color: Colors.card, fontSize: 13, fontWeight: '600' },
  storyContent: {
    marginTop: 'auto',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
    zIndex: 2,
    position: 'relative',
  },
  storyBody: { color: Colors.card, fontSize: 16, lineHeight: 23 },
  storyCta: { marginTop: Spacing.sm },
  tapZones: {
    position: 'absolute',
    top: 96,
    left: 0,
    right: 0,
    bottom: 140,
    flexDirection: 'row',
    zIndex: 1,
  },
  leftTap: { flex: 1 },
  rightTap: { flex: 1 },
});

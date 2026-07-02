import { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, type Href } from 'expo-router';

import { AppText } from '@/components/shared/AppText';
import { RemoteImage } from '@/components/shared/RemoteImage';
import { ActionButton } from '@/components/shared/ActionButton';
import { Colors, Radius, Spacing } from '@/constants/theme';
import type { Campaign } from '@/lib/types';

type UpdateStoriesProps = {
  campaigns: Campaign[];
};

export function UpdateStories({ campaigns }: UpdateStoriesProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const sevenDaysAgo = Date.now() - 7 * 86400000;
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [stepProgress, setStepProgress] = useState(0);

  const withRecentUpdates = campaigns
    .filter((c) =>
      c.updates.some((u) => new Date(u.createdAt).getTime() > sevenDaysAgo),
    )
    .slice(0, 10);

  const activeCampaign = activeIndex === null ? null : withRecentUpdates[activeIndex];

  const activeUpdate = useMemo(() => {
    if (!activeCampaign) return null;
    const sorted = [...activeCampaign.updates].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    return sorted[0] ?? null;
  }, [activeCampaign]);

  useEffect(() => {
    if (activeIndex === null) return;
    setStepProgress(0);
    const interval = setInterval(() => {
      setStepProgress((prev) => {
        const next = prev + 0.035;
        if (next >= 1) {
          if (activeIndex < withRecentUpdates.length - 1) {
            const nextIndex = activeIndex + 1;
            setReadIds((ids) => {
              const currentId = withRecentUpdates[activeIndex]?.id;
              if (!currentId || ids.includes(currentId)) return ids;
              return [...ids, currentId];
            });
            setActiveIndex(nextIndex);
            return 0;
          }
          setReadIds((ids) => {
            const currentId = withRecentUpdates[activeIndex]?.id;
            if (!currentId || ids.includes(currentId)) return ids;
            return [...ids, currentId];
          });
          setActiveIndex(null);
          return 0;
        }
        return next;
      });
    }, 120);
    return () => clearInterval(interval);
  }, [activeIndex, withRecentUpdates]);

  if (withRecentUpdates.length === 0) return null;

  function openStory(index: number) {
    const id = withRecentUpdates[index]?.id;
    if (id) {
      setReadIds((ids) => (ids.includes(id) ? ids : [...ids, id]));
    }
    setStepProgress(0);
    setActiveIndex(index);
  }

  function prevStory() {
    if (activeIndex === null) return;
    if (activeIndex === 0) {
      setStepProgress(0);
      return;
    }
    setActiveIndex(activeIndex - 1);
    setStepProgress(0);
  }

  function nextStory() {
    if (activeIndex === null) return;
    if (activeIndex >= withRecentUpdates.length - 1) {
      setActiveIndex(null);
      return;
    }
    setActiveIndex(activeIndex + 1);
    setStepProgress(0);
  }

  return (
    <>
      <View style={styles.wrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scroll}>
          {withRecentUpdates.map((c, index) => {
            const seen = readIds.includes(c.id);
            return (
              <Pressable
                key={c.id}
                style={styles.story}
                onPress={() => openStory(index)}>
                <View style={[styles.ring, seen && styles.ringSeen]}>
                  <RemoteImage
                    uri={c.coverImageUrl}
                    fallbackSeed={c.id}
                    style={styles.avatar}
                    contentFit="cover"
                  />
                </View>
                <AppText variant="caption" numberOfLines={2} style={styles.label}>
                  {c.societyName.split(' ')[0]}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <Modal visible={activeIndex !== null} animationType="fade" transparent>
        {activeCampaign && (
          <View style={styles.modal}>
            <RemoteImage
              uri={activeCampaign.coverImageUrl}
              fallbackSeed={activeCampaign.id}
              style={styles.storyBg}
              contentFit="cover"
            />
            <View style={styles.scrim} />

            <View style={[styles.storyTop, { paddingTop: insets.top + 8 }]}>
              <View style={styles.progressRow}>
                {withRecentUpdates.map((story, index) => {
                  const isPast = activeIndex !== null && index < activeIndex;
                  const isCurrent = index === activeIndex;
                  const fill = isPast ? 1 : isCurrent ? stepProgress : 0;
                  return (
                    <View key={story.id} style={styles.progressTrack}>
                      <View style={[styles.progressFill, { flex: fill }]} />
                      <View style={{ flex: 1 - fill }} />
                    </View>
                  );
                })}
              </View>
              <View style={styles.storyMeta}>
                <AppText style={styles.storySociety}>
                  {activeCampaign.societyName}
                </AppText>
                <Pressable onPress={() => setActiveIndex(null)} hitSlop={10}>
                  <AppText style={styles.close}>Close</AppText>
                </Pressable>
              </View>
            </View>

            <View style={styles.storyContent}>
              <AppText style={styles.storyTitle}>{activeCampaign.title}</AppText>
              {activeUpdate ? (
                <>
                  <AppText variant="label" style={styles.storyChip}>
                    Recent update
                  </AppText>
                  <AppText variant="body" style={styles.storyBody}>
                    {activeUpdate.body}
                  </AppText>
                </>
              ) : (
                <AppText variant="body" style={styles.storyBody}>
                  {activeCampaign.shortDescription}
                </AppText>
              )}
              <ActionButton
                label="View fundraiser"
                onPress={() => {
                  setActiveIndex(null);
                  router.push(`/campaign/${activeCampaign.id}` as Href);
                }}
                style={styles.storyCta}
              />
            </View>

            <View style={styles.tapZones}>
              <Pressable style={styles.leftTap} onPress={prevStory} />
              <Pressable style={styles.rightTap} onPress={nextStory} />
            </View>
          </View>
        )}
      </Modal>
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
  story: { width: 68, alignItems: 'center', gap: 4 },
  ring: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2.5,
    borderColor: Colors.accent,
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringSeen: { borderColor: Colors.border },
  avatar: { width: 56, height: 56, borderRadius: 28 },
  label: { fontSize: 10, textAlign: 'center', color: Colors.text },
  modal: { flex: 1, backgroundColor: '#000' },
  storyBg: { ...StyleSheet.absoluteFill },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.45)' },
  storyTop: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  progressRow: { flexDirection: 'row', gap: 4 },
  progressTrack: {
    flex: 1,
    height: 3,
    borderRadius: 999,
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
  storySociety: { color: Colors.card, fontSize: 14 },
  close: { color: Colors.card, fontSize: 13 },
  storyContent: {
    marginTop: 'auto',
    paddingHorizontal: Spacing.lg,
    paddingBottom: 48,
    gap: Spacing.md,
  },
  storyTitle: { color: Colors.card, fontSize: 28, lineHeight: 34 },
  storyChip: {
    alignSelf: 'flex-start',
    color: Colors.card,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  storyBody: { color: Colors.card, fontSize: 16, lineHeight: 23 },
  storyCta: { marginTop: Spacing.sm },
  tapZones: { ...StyleSheet.absoluteFill, flexDirection: 'row' },
  leftTap: { flex: 1 },
  rightTap: { flex: 1 },
});

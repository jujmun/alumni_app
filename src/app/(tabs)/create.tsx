import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRouter, type Href } from 'expo-router';

import { FormField } from '@/components/create/FormField';
import { StepIndicator } from '@/components/create/StepIndicator';
import { CATEGORY_OPTIONS, FilterChips } from '@/components/explore/FilterChips';
import { ScreenContainer } from '@/components/shared/EmptyState';
import { AppText } from '@/components/shared/AppText';
import { ActionButton } from '@/components/shared/ActionButton';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useApp } from '@/lib/app-context';
import { CATEGORIES, type Category } from '@/lib/types';

import { DEFAULT_CAMPAIGN_IMAGE } from '@/lib/sample-images';

const DEFAULT_IMAGE = DEFAULT_CAMPAIGN_IMAGE;

export default function CreateScreen() {
  const router = useRouter();
  const { addCampaign, currentUser } = useApp();
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [societyName, setSocietyName] = useState('');
  const [campus, setCampus] = useState(currentUser.school);
  const [category, setCategory] = useState<Category>('Societies');
  const [goal, setGoal] = useState('');
  const [deadline, setDeadline] = useState('');
  const [beneficiary, setBeneficiary] = useState('');
  const [story, setStory] = useState('');
  const [coverUri, setCoverUri] = useState<string | null>(null);
  const [extraUris, setExtraUris] = useState<string[]>([]);

  async function pickCover() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setCoverUri(result.assets[0].uri);
    }
  }

  async function pickExtra() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setExtraUris((prev) => [...prev, result.assets[0].uri]);
    }
  }

  function validateStep(): boolean {
    setError('');
    if (step === 0) {
      if (!title.trim()) {
        setError('Enter a campaign title.');
        return false;
      }
      if (!societyName.trim()) {
        setError('Enter a society or club name.');
        return false;
      }
      if (!campus.trim()) {
        setError('Enter a campus.');
        return false;
      }
    }
    if (step === 1) {
      const g = parseFloat(goal);
      if (!g || g <= 0) {
        setError('Enter a valid goal amount.');
        return false;
      }
      if (!story.trim()) {
        setError('Tell your story.');
        return false;
      }
      if (!beneficiary.trim()) {
        setError('Who receives the funds?');
        return false;
      }
    }
    return true;
  }

  function handleNext() {
    if (!validateStep()) return;
    if (step < 2) setStep(step + 1);
    else handleLaunch();
  }

  function handleLaunch() {
    if (!validateStep()) return;
    const cover = coverUri ?? DEFAULT_IMAGE;
    addCampaign({
      title: title.trim(),
      shortDescription: story.trim().slice(0, 120),
      story: story.trim(),
      whyItMatters: story.trim(),
      organizerId: currentUser.id,
      societyName: societyName.trim(),
      campus: campus.trim(),
      category,
      goal: parseFloat(goal),
      coverImageUrl: cover,
      imageUrls: extraUris.length ? extraUris : [cover],
      beneficiary: beneficiary.trim(),
      deadline: deadline || undefined,
    });
    router.replace('/' as Href);
  }

  return (
    <ScreenContainer>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <AppText variant="title" style={styles.heading}>
          Create campaign
        </AppText>
        <StepIndicator current={step} labels={['Basics', 'Funding', 'Media']} />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {step === 0 && (
            <>
              <FormField label="Campaign title" value={title} onChangeText={setTitle} placeholder="What are you raising for?" />
              <FormField label="Society / club" value={societyName} onChangeText={setSocietyName} placeholder="e.g. Rugby Club" />
              <FormField label="Campus" value={campus} onChangeText={setCampus} placeholder="Your university or college" />
              <AppText variant="label" muted style={styles.catLabel}>
                Category
              </AppText>
              <FilterChips
                selected={category}
                onSelect={(v) => setCategory(v as Category)}
                options={CATEGORY_OPTIONS.filter((c) => c.value !== 'All')}
              />
            </>
          )}

          {step === 1 && (
            <>
              <FormField label="Goal amount (£)" value={goal} onChangeText={setGoal} keyboardType="decimal-pad" placeholder="1000" />
              <FormField label="Deadline (YYYY-MM-DD)" value={deadline} onChangeText={setDeadline} placeholder="2026-06-01" />
              <FormField label="Beneficiary" value={beneficiary} onChangeText={setBeneficiary} placeholder="Who receives the funds?" />
              <FormField label="Your story" value={story} onChangeText={setStory} multiline placeholder="Why does this matter?" />
            </>
          )}

          {step === 2 && (
            <>
              <AppText variant="label" muted>
                Cover image
              </AppText>
              <Pressable onPress={pickCover} style={styles.imagePicker}>
                {coverUri ? (
                  <Image source={{ uri: coverUri }} style={styles.preview} />
                ) : (
                  <AppText muted>Tap to add cover photo</AppText>
                )}
              </Pressable>

              <AppText variant="label" muted style={styles.catLabel}>
                Extra images (optional)
              </AppText>
              <Pressable onPress={pickExtra} style={styles.addImageBtn}>
                <AppText style={styles.addImageText}>+ Add image</AppText>
              </Pressable>
              {extraUris.map((uri, i) => (
                <Image key={i} source={{ uri }} style={styles.thumb} />
              ))}

              <View style={styles.review}>
                <AppText variant="subtitle" style={styles.reviewTitle}>
                  {title || 'Campaign title'}
                </AppText>
                <AppText variant="caption" muted>
                  {societyName} · {campus}
                </AppText>
                <AppText variant="body" muted numberOfLines={3}>
                  {story}
                </AppText>
              </View>
            </>
          )}

          {error ? <AppText style={styles.error}>{error}</AppText> : null}
        </ScrollView>

        <View style={styles.footer}>
          {step > 0 && (
            <ActionButton label="Back" variant="secondary" onPress={() => setStep(step - 1)} style={styles.backBtn} compact />
          )}
          <ActionButton
            label={step === 2 ? 'Launch campaign' : 'Continue'}
            onPress={handleNext}
            style={styles.nextBtn}
          />
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  heading: { color: Colors.primary, paddingTop: Spacing.md },
  scroll: { paddingBottom: Spacing.lg },
  catLabel: { marginBottom: Spacing.sm, marginTop: Spacing.sm },
  imagePicker: {
    height: 160,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    overflow: 'hidden',
  },
  preview: { width: '100%', height: '100%' },
  addImageBtn: {
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.accent,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  addImageText: { fontFamily: Fonts.sans.semiBold, color: Colors.accent },
  thumb: { width: 80, height: 80, borderRadius: Radius.sm, marginRight: Spacing.sm, marginBottom: Spacing.sm },
  review: {
    backgroundColor: Colors.background,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  reviewTitle: { color: Colors.primary },
  error: { color: Colors.error, marginTop: Spacing.md },
  footer: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingBottom: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  backBtn: { flex: 1 },
  nextBtn: { flex: 2 },
});

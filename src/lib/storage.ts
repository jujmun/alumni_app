import AsyncStorage from '@react-native-async-storage/async-storage';

import { SEED_DATA } from './seed-data';
import { DEFAULT_ENGAGEMENT } from './engagement';
import type { AppData, AppPerspective } from './types';

const STORAGE_KEY = '@alma-matter/data-v4';
const LEGACY_STORAGE_KEY = '@alma-matter/data-v3';
const PERSPECTIVE_KEY = '@alma-matter/perspective-v1';

function mergeWithSeedDefaults(parsed: AppData): AppData {
  const merged: AppData = {
    ...parsed,
    engagement: parsed.engagement ?? { ...DEFAULT_ENGAGEMENT },
    stories: parsed.stories?.length ? parsed.stories : SEED_DATA.stories,
    viewedStoryIds: parsed.viewedStoryIds ?? [],
  };
  return merged;
}

async function loadFromKey(key: string): Promise<AppData | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return null;
    return mergeWithSeedDefaults(JSON.parse(raw) as AppData);
  } catch {
    return null;
  }
}

export async function loadAppData(): Promise<AppData> {
  const current = await loadFromKey(STORAGE_KEY);
  if (current) return current;

  const legacy = await loadFromKey(LEGACY_STORAGE_KEY);
  if (legacy) {
    await saveAppData(legacy);
    return legacy;
  }

  await saveAppData(SEED_DATA);
  return SEED_DATA;
}

export async function saveAppData(data: AppData): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export async function loadPerspective(): Promise<AppPerspective | null> {
  try {
    const raw = await AsyncStorage.getItem(PERSPECTIVE_KEY);
    if (raw === 'student' || raw === 'college' || raw === 'alumni') {
      return raw;
    }
  } catch {
    // fall through
  }
  return null;
}

export async function savePerspective(perspective: AppPerspective): Promise<void> {
  await AsyncStorage.setItem(PERSPECTIVE_KEY, perspective);
}

export async function clearPerspective(): Promise<void> {
  await AsyncStorage.removeItem(PERSPECTIVE_KEY);
}

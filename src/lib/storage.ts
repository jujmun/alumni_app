import AsyncStorage from '@react-native-async-storage/async-storage';

import { SEED_DATA } from './seed-data';
import { DEFAULT_ENGAGEMENT } from './engagement';
import type { AppData } from './types';

const STORAGE_KEY = '@alma-matter/data-v3';

export async function loadAppData(): Promise<AppData> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppData;
      if (!parsed.engagement) {
        parsed.engagement = { ...DEFAULT_ENGAGEMENT };
      }
      return parsed;
    }
  } catch {
    // fall through
  }
  await saveAppData(SEED_DATA);
  return SEED_DATA;
}

export async function saveAppData(data: AppData): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

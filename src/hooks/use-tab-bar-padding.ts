import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tabBarBottomPadding } from '@/constants/theme';

export function useTabBarPadding(extra = 0) {
  const insets = useSafeAreaInsets();
  return tabBarBottomPadding(insets.bottom, extra);
}

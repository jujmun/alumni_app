import type { SymbolViewProps } from 'expo-symbols';

import type { AppPerspective } from './types';

export function canDonate(perspective: AppPerspective | null): boolean {
  return perspective !== 'student';
}

export type PerspectiveOption = {
  perspective: AppPerspective;
  title: string;
  description: string;
  icon: SymbolViewProps['name'];
};

export const PERSPECTIVE_OPTIONS: PerspectiveOption[] = [
  {
    perspective: 'student',
    title: 'Student',
    description: 'Run campaigns, join societies, raise funds',
    icon: { ios: 'graduationcap.fill', android: 'school', web: 'school' },
  },
  {
    perspective: 'college',
    title: 'College',
    description: 'Monitor campus fundraising activity',
    icon: { ios: 'building.columns.fill', android: 'account_balance', web: 'account_balance' },
  },
  {
    perspective: 'alumni',
    title: 'Alumni',
    description: 'Support students and societies you care about',
    icon: { ios: 'heart.fill', android: 'favorite', web: 'favorite' },
  },
];

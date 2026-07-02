import { useEffect, type ReactNode } from 'react';
import { useRouter, useSegments } from 'expo-router';

import { useApp } from '@/lib/app-context';

export function PerspectiveGuard({ children }: { children: ReactNode }) {
  const { isLoading, perspective } = useApp();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (isLoading) return;

    const onWelcome = segments[0] === 'welcome';

    if (!perspective && !onWelcome) {
      router.replace('/welcome');
      return;
    }

    if (perspective && onWelcome) {
      router.replace('/');
    }
  }, [isLoading, perspective, segments, router]);

  return children;
}

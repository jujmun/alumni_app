import { useEffect, type ReactNode } from 'react';
import { useRouter, useSegments } from 'expo-router';

import { useApp } from '@/lib/app-context';

export function PerspectiveGuard({ children }: { children: ReactNode }) {
  const { isLoading, isAuthenticated, perspective } = useApp();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (isLoading) return;

    const onLogin = segments[0] === 'login';
    const onWelcome = segments[0] === 'welcome';

    if (!isAuthenticated && !onLogin) {
      router.replace('/login');
      return;
    }

    if (isAuthenticated && onLogin) {
      router.replace(perspective ? '/' : '/welcome');
      return;
    }

    if (isAuthenticated && !perspective && !onWelcome) {
      router.replace('/welcome');
      return;
    }

    if (isAuthenticated && perspective && onWelcome) {
      router.replace('/');
    }
  }, [isLoading, isAuthenticated, perspective, segments, router]);

  return children;
}

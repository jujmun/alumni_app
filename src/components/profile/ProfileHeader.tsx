import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/shared/AppText';
import { Avatar } from '@/components/shared/Avatar';
import { VerifiedBadge } from '@/components/shared/VerifiedBadge';
import { BadgeRow } from '@/components/profile/BadgeRow';
import { StreakBadge } from '@/components/profile/StreakBadge';
import { Colors, Spacing } from '@/constants/theme';
import type { AppPerspective, BadgeId, User } from '@/lib/types';

type ProfileHeaderProps = {
  user: User;
  perspective?: AppPerspective | null;
  stats: { campaigns: number; supported: number; following: number; streak: number };
  badges: BadgeId[];
};

function perspectiveBadgeLabel(perspective: AppPerspective | null | undefined, verified?: boolean) {
  if (perspective === 'college') return 'Campus admin';
  if (perspective === 'student' && verified) return 'Verified student';
  if (perspective === 'alumni' && verified) return 'Verified alumni';
  if (verified) return 'Verified';
  return null;
}

export function ProfileHeader({ user, perspective, stats, badges }: ProfileHeaderProps) {
  const badgeLabel = perspectiveBadgeLabel(perspective, user.verified);

  return (
    <View style={styles.wrap}>
      <Avatar name={user.name} imageUrl={user.avatarUrl} size={72} />
      <AppText variant="title" style={styles.name}>
        {user.name}
      </AppText>
      <AppText variant="caption" muted>
        {user.school}
      </AppText>
      {user.bio && (
        <AppText variant="body" muted style={styles.bio}>
          {user.bio}
        </AppText>
      )}
      {badgeLabel && <VerifiedBadge label={badgeLabel} />}

      {perspective !== 'college' && <StreakBadge streak={stats.streak} />}

      <View style={styles.stats}>
        <Stat label="Campaigns" value={stats.campaigns} />
        <Stat label="Supported" value={stats.supported} />
        <Stat label="Following" value={stats.following} />
        <Stat label="Streak" value={stats.streak} />
      </View>

      <BadgeRow badges={badges} />
    </View>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.stat}>
      <AppText variant="subtitle" style={styles.statValue}>
        {value}
      </AppText>
      <AppText variant="caption" muted>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.xxl, width: '100%' },
  name: { color: Colors.primary, marginTop: Spacing.sm },
  bio: { textAlign: 'center', paddingHorizontal: Spacing.xxl },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.xl,
    marginTop: Spacing.lg,
    width: '100%',
  },
  stat: { alignItems: 'center', minWidth: 64 },
  statValue: { color: Colors.primary },
});

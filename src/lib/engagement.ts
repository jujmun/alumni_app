import type { AppData, BadgeId, UserEngagement } from './types';

export const BADGE_LABELS: Record<BadgeId, { title: string; description: string }> = {
  first_donation: {
    title: 'First Donation',
    description: 'Made your first contribution to a campus cause.',
  },
  repeat_supporter: {
    title: 'Repeat Supporter',
    description: 'Donated to 3 or more campaigns.',
  },
  campaign_launcher: {
    title: 'Campaign Launcher',
    description: 'Created your first fundraising campaign.',
  },
  society_champion: {
    title: 'Society Champion',
    description: 'Following 3 or more societies.',
  },
  week_warrior: {
    title: 'Week Warrior',
    description: 'Maintained a 7-day support streak.',
  },
};

export const DEFAULT_ENGAGEMENT: UserEngagement = {
  supportStreak: 0,
  lastEngagementDate: '',
  longestStreak: 0,
  earnedBadges: [],
};

function todayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function updateEngagementStreak(
  engagement: UserEngagement,
  appData: AppData,
): {
  engagement: UserEngagement;
  streakBroken: boolean;
  newBadges: BadgeId[];
} {
  const today = todayDateString();
  const yesterday = yesterdayDateString();
  let { supportStreak, lastEngagementDate, longestStreak } = engagement;
  let streakBroken = false;

  if (lastEngagementDate === today) {
    return { engagement, streakBroken: false, newBadges: [] };
  }

  if (lastEngagementDate === yesterday) {
    supportStreak += 1;
  } else if (lastEngagementDate && supportStreak > 0) {
    streakBroken = true;
    supportStreak = 1;
  } else {
    supportStreak = 1;
  }

  longestStreak = Math.max(longestStreak, supportStreak);
  const updated: UserEngagement = {
    ...engagement,
    supportStreak,
    lastEngagementDate: today,
    longestStreak,
  };

  const newBadges = checkBadgeUnlocks(updated, appData);
  return {
    engagement: { ...updated, earnedBadges: [...updated.earnedBadges, ...newBadges] },
    streakBroken,
    newBadges,
  };
}

export function checkBadgeUnlocks(
  engagement: UserEngagement,
  data: AppData,
): BadgeId[] {
  const earned = new Set(engagement.earnedBadges);
  const newBadges: BadgeId[] = [];

  const userDonations = data.donations.filter((d) => d.donorId === data.currentUserId);

  if (userDonations.length >= 1 && !earned.has('first_donation')) {
    newBadges.push('first_donation');
  }
  if (userDonations.length >= 3 && !earned.has('repeat_supporter')) {
    newBadges.push('repeat_supporter');
  }
  if (
    data.campaigns.some((c) => c.organizerId === data.currentUserId) &&
    !earned.has('campaign_launcher')
  ) {
    newBadges.push('campaign_launcher');
  }
  if (data.followedSocietyIds.length >= 3 && !earned.has('society_champion')) {
    newBadges.push('society_champion');
  }
  if (engagement.supportStreak >= 7 && !earned.has('week_warrior')) {
    newBadges.push('week_warrior');
  }

  return newBadges;
}

export function mergeBadges(
  engagement: UserEngagement,
  data: AppData,
): { engagement: UserEngagement; newBadges: BadgeId[] } {
  const newBadges = checkBadgeUnlocks(engagement, data);
  if (newBadges.length === 0) return { engagement, newBadges: [] };
  return {
    engagement: {
      ...engagement,
      earnedBadges: [...engagement.earnedBadges, ...newBadges],
    },
    newBadges,
  };
}

export function crossedMilestone(
  prevPercent: number,
  nextPercent: number,
): number | null {
  for (const threshold of [25, 50, 75, 100]) {
    if (prevPercent < threshold && nextPercent >= threshold) {
      return threshold;
    }
  }
  return null;
}

export function getMilestoneCopy(percent: number, title: string): string {
  if (percent >= 100) return `${title} is fully funded!`;
  if (percent >= 75) return `Almost there — ${title} is ${percent}% funded`;
  if (percent >= 50) return `Halfway there — ${title} hit ${percent}%`;
  if (percent >= 25) return `Great momentum — ${title} reached ${percent}%`;
  return `${percent}% funded`;
}

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import {
  BADGE_LABELS,
  crossedMilestone,
  mergeBadges,
  updateEngagementStreak,
} from './engagement';
import {
  clearAuthSession,
  loadAppData,
  loadAuthSession,
  loadPerspective,
  saveAppData,
  saveAuthSession,
  savePerspective,
  clearPerspective as clearStoredPerspective,
} from './storage';
import { PERSPECTIVE_PRESETS, SEED_DATA } from './seed-data';
import { canDonate as getCanDonate } from './perspectives';
import { daysUntil } from './format';
import type {
  AppData,
  AppPerspective,
  BadgeId,
  Campaign,
  Category,
  CreateCampaignInput,
  Donation,
  FeedMode,
  Notification,
  Society,
  Story,
  User,
} from './types';

export type DonationResult = {
  milestone: number | null;
  newBadges: BadgeId[];
  streakBroken: boolean;
};

type AppContextValue = {
  isLoading: boolean;
  isAuthenticated: boolean;
  authEmail: string | null;
  login: (email: string, password: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  logout: () => Promise<void>;
  perspective: AppPerspective | null;
  canDonate: boolean;
  setPerspective: (perspective: AppPerspective) => Promise<void>;
  clearPerspective: () => Promise<void>;
  data: AppData;
  currentUser: User;
  addCampaign: (input: CreateCampaignInput) => Campaign;
  addDonation: (params: {
    campaignId: string;
    donorName: string;
    amount: number;
    message?: string;
  }) => DonationResult;
  toggleLike: (campaignId: string) => void;
  toggleSave: (campaignId: string) => boolean;
  toggleFollowSociety: (societyId: string) => BadgeId[];
  toggleFollowUser: (userId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  reportCampaign: (campaignId: string) => void;
  refreshData: () => Promise<void>;
  getCampaignById: (id: string) => Campaign | undefined;
  getUserById: (id: string) => User | undefined;
  getSocietyById: (id: string) => Society | undefined;
  getFeedCampaigns: (mode?: FeedMode) => Campaign[];
  getExploreCampaigns: (opts?: {
    query?: string;
    category?: Category | 'All';
    filter?: 'trending' | 'urgent' | 'all';
  }) => Campaign[];
  getDonationsForCampaign: (campaignId: string) => Donation[];
  getNotifications: () => Notification[];
  getUnreadCount: () => number;
  isLiked: (campaignId: string) => boolean;
  isSaved: (campaignId: string) => boolean;
  isFollowingSociety: (societyId: string) => boolean;
  isCampaignTrending: (campaign: Campaign) => boolean;
  getMyCampaigns: () => Campaign[];
  getSavedCampaigns: () => Campaign[];
  getSocietyStats: (societyId: string) => {
    followerCount: number;
    activeCampaigns: number;
    totalRaised: number;
  };
  getSocietyActivity: (societyId: string) => {
    id: string;
    type: 'donation' | 'update';
    title: string;
    body: string;
    createdAt: string;
    campaignId: string;
  }[];
  getSocietyTopSupporters: (societyId: string) => { name: string; amount: number }[];
  getActiveStories: () => Story[];
  markStoryViewed: (storyId: string) => void;
  isStoryViewed: (storyId: string) => boolean;
};

const AppContext = createContext<AppContextValue | null>(null);

function hasNotification(
  notifications: Notification[],
  key: string,
): boolean {
  return notifications.some((n) => `${n.type}-${n.campaignId}-${n.body}` === key);
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(SEED_DATA);
  const [perspective, setPerspectiveState] = useState<AppPerspective | null>(null);
  const [authEmail, setAuthEmail] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const persist = useCallback(async (next: AppData) => {
    setData(next);
    await saveAppData(next);
  }, []);

  const checkDeadlineNotifications = useCallback((appData: AppData): AppData => {
    let next = appData;
    const saved = new Set(appData.savedCampaignIds);

    for (const campaign of appData.campaigns) {
      if (!saved.has(campaign.id) || !campaign.deadline) continue;
      const days = daysUntil(campaign.deadline);
      if (days === null || days < 0) continue;

      if (days <= 3 && days > 1) {
        const key = `milestone-${campaign.id}-deadline-3`;
        if (!hasNotification(next.notifications, key)) {
          next = {
            ...next,
            notifications: [
              {
                id: `n-${Date.now()}-${campaign.id}-3d`,
                type: 'milestone',
                title: 'Deadline approaching',
                body: `${campaign.title} ends in ${days} days — still time to support`,
                campaignId: campaign.id,
                read: false,
                createdAt: new Date().toISOString(),
              },
              ...next.notifications,
            ],
          };
        }
      }

      if (days <= 1 && days >= 0) {
        const key = `milestone-${campaign.id}-deadline-1`;
        if (!hasNotification(next.notifications, key)) {
          next = {
            ...next,
            notifications: [
              {
                id: `n-${Date.now()}-${campaign.id}-1d`,
                type: 'milestone',
                title: 'Last chance',
                body: `${campaign.title} ends ${days === 0 ? 'today' : 'tomorrow'}`,
                campaignId: campaign.id,
                read: false,
                createdAt: new Date().toISOString(),
              },
              ...next.notifications,
            ],
          };
        }
      }
    }

    return next;
  }, []);

  useEffect(() => {
    Promise.all([loadAppData(), loadPerspective(), loadAuthSession()])
      .then(([loadedData, loadedPerspective, authSession]) => {
        const withDeadlines = checkDeadlineNotifications(loadedData);
        setData(withDeadlines);
        setPerspectiveState(loadedPerspective);
        setAuthEmail(authSession?.email ?? null);
        if (withDeadlines !== loadedData) saveAppData(withDeadlines);
      })
      .catch(() => setData(SEED_DATA))
      .finally(() => setIsLoading(false));
  }, [checkDeadlineNotifications]);

  const login = useCallback(async (email: string, password: string) => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      return { ok: false as const, error: 'Enter your email address' };
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      return { ok: false as const, error: 'Enter a valid email address' };
    }
    if (!password) {
      return { ok: false as const, error: 'Enter your password' };
    }

    const session = { email: trimmedEmail, loggedInAt: new Date().toISOString() };
    await saveAuthSession(session);
    setAuthEmail(trimmedEmail);
    return { ok: true as const };
  }, []);

  const logout = useCallback(async () => {
    await clearAuthSession();
    setAuthEmail(null);
  }, []);

  const setPerspective = useCallback(
    async (nextPerspective: AppPerspective) => {
      const preset = PERSPECTIVE_PRESETS[nextPerspective];
      const collegeUser = SEED_DATA.users.find((u) => u.id === 'user-5');
      const hasCollegeUser = data.users.some((u) => u.id === 'user-5');
      const users =
        hasCollegeUser || !collegeUser ? data.users : [...data.users, collegeUser];

      const next: AppData = {
        ...data,
        ...preset,
        users,
      };
      await savePerspective(nextPerspective);
      setPerspectiveState(nextPerspective);
      await persist(next);
    },
    [data, persist],
  );

  const clearPerspective = useCallback(async () => {
    await clearStoredPerspective();
    setPerspectiveState(null);
  }, []);

  const refreshData = useCallback(async () => {
    const d = await loadAppData();
    setData(checkDeadlineNotifications(d));
  }, [checkDeadlineNotifications]);

  const currentUser = useMemo(
    () => data.users.find((u) => u.id === data.currentUserId) ?? data.users[0],
    [data],
  );

  const canDonate = useMemo(() => getCanDonate(perspective), [perspective]);

  const addNotificationToData = (
    appData: AppData,
    n: Omit<Notification, 'id' | 'createdAt' | 'read'>,
  ): AppData => {
    const notification: Notification = {
      ...n,
      id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    return { ...appData, notifications: [notification, ...appData.notifications] };
  };

  const applyEngagement = useCallback(
    (appData: AppData): { data: AppData; newBadges: BadgeId[]; streakBroken: boolean } => {
      const streakResult = updateEngagementStreak(appData.engagement, appData);
      let next: AppData = { ...appData, engagement: streakResult.engagement };
      const badgeResult = mergeBadges(next.engagement, next);
      next = { ...next, engagement: badgeResult.engagement };

      const allNewBadges = [...streakResult.newBadges, ...badgeResult.newBadges];
      for (const badge of allNewBadges) {
        next = addNotificationToData(next, {
          type: 'milestone',
          title: 'Achievement unlocked',
          body: `You earned ${BADGE_LABELS[badge].title}`,
        });
      }

      return { data: next, newBadges: allNewBadges, streakBroken: streakResult.streakBroken };
    },
    [],
  );

  const addCampaign = useCallback(
    (input: CreateCampaignInput): Campaign => {
      if (!data) throw new Error('Not loaded');
      const campaign: Campaign = {
        ...input,
        id: `c-${Date.now()}`,
        raised: 0,
        donorCount: 0,
        likeCount: 0,
        saveCount: 0,
        verified: false,
        tags: input.tags ?? [],
        updates: [],
        createdAt: new Date().toISOString(),
      };
      let next: AppData = { ...data, campaigns: [campaign, ...data.campaigns] };
      const badgeResult = mergeBadges(next.engagement, next);
      next = { ...next, engagement: badgeResult.engagement };
      for (const badge of badgeResult.newBadges) {
        next = addNotificationToData(next, {
          type: 'milestone',
          title: 'Achievement unlocked',
          body: `You earned ${BADGE_LABELS[badge].title}`,
        });
      }
      persist(next);
      return campaign;
    },
    [data, persist],
  );

  const addDonation = useCallback(
    (params: { campaignId: string; donorName: string; amount: number; message?: string }) => {
      const empty: DonationResult = { milestone: null, newBadges: [], streakBroken: false };
      if (!data) return empty;
      const campaign = data.campaigns.find((c) => c.id === params.campaignId);
      if (!campaign) return empty;

      const prevPercent = Math.round((campaign.raised / campaign.goal) * 100);

      const donation: Donation = {
        id: `d-${Date.now()}`,
        campaignId: params.campaignId,
        campaignTitle: campaign.title,
        donorName: params.donorName,
        donorId: data.currentUserId,
        amount: params.amount,
        message: params.message,
        createdAt: new Date().toISOString(),
      };

      const campaigns = data.campaigns.map((c) =>
        c.id === params.campaignId
          ? {
              ...c,
              raised: c.raised + params.amount,
              donorCount: c.donorCount + 1,
            }
          : c,
      );

      let next: AppData = {
        ...data,
        campaigns,
        donations: [donation, ...data.donations],
      };

      const updated = campaigns.find((c) => c.id === params.campaignId)!;
      const nextPercent = Math.round((updated.raised / updated.goal) * 100);
      const milestone = crossedMilestone(prevPercent, nextPercent);

      if (milestone) {
        next = addNotificationToData(next, {
          type: 'milestone',
          title: 'Milestone reached',
          body: `${updated.title} hit ${milestone}% of its goal`,
          campaignId: updated.id,
        });
      }

      if (updated.organizerId === data.currentUserId) {
        next = addNotificationToData(next, {
          type: 'donation',
          title: 'New donation',
          body: `${params.donorName} gave £${params.amount} to ${updated.title}`,
          campaignId: updated.id,
        });
      }

      const engagementResult = applyEngagement(next);
      next = engagementResult.data;

      persist(next);
      return {
        milestone,
        newBadges: engagementResult.newBadges,
        streakBroken: engagementResult.streakBroken,
      };
    },
    [data, persist, applyEngagement],
  );

  const toggleLike = useCallback(
    (campaignId: string) => {
      if (!data) return;
      const liked = data.likedCampaignIds.includes(campaignId);
      const likedCampaignIds = liked
        ? data.likedCampaignIds.filter((id) => id !== campaignId)
        : [...data.likedCampaignIds, campaignId];
      const campaigns = data.campaigns.map((c) =>
        c.id === campaignId ? { ...c, likeCount: c.likeCount + (liked ? -1 : 1) } : c,
      );
      persist({ ...data, likedCampaignIds, campaigns });
    },
    [data, persist],
  );

  const toggleSave = useCallback(
    (campaignId: string): boolean => {
      if (!data) return false;
      const saved = data.savedCampaignIds.includes(campaignId);
      const savedCampaignIds = saved
        ? data.savedCampaignIds.filter((id) => id !== campaignId)
        : [...data.savedCampaignIds, campaignId];
      const campaigns = data.campaigns.map((c) =>
        c.id === campaignId ? { ...c, saveCount: c.saveCount + (saved ? -1 : 1) } : c,
      );
      let next: AppData = { ...data, savedCampaignIds, campaigns };

      if (!saved) {
        const campaign = campaigns.find((c) => c.id === campaignId);
        if (campaign && campaign.organizerId === data.currentUserId) {
          next = addNotificationToData(next, {
            type: 'save',
            title: 'Campaign saved',
            body: `${currentUser.name} saved ${campaign.title}`,
            campaignId,
          });
        }
      }

      persist(next);
      return !saved;
    },
    [data, persist, currentUser.name],
  );

  const toggleFollowSociety = useCallback(
    (societyId: string): BadgeId[] => {
      if (!data) return [];
      const following = data.followedSocietyIds.includes(societyId);
      const followedSocietyIds = following
        ? data.followedSocietyIds.filter((id) => id !== societyId)
        : [...data.followedSocietyIds, societyId];

      let next: AppData = { ...data, followedSocietyIds };

      if (!following) {
        const society = data.societies.find((s) => s.id === societyId);
        if (society) {
          next = addNotificationToData(next, {
            type: 'follow',
            title: 'New follower',
            body: `${currentUser.name} started following ${society.name}`,
            societyId,
          });
        }
      }

      const badgeResult = mergeBadges(next.engagement, next);
      next = { ...next, engagement: badgeResult.engagement };
      for (const badge of badgeResult.newBadges) {
        next = addNotificationToData(next, {
          type: 'milestone',
          title: 'Achievement unlocked',
          body: `You earned ${BADGE_LABELS[badge].title}`,
        });
      }

      persist(next);
      return badgeResult.newBadges;
    },
    [data, persist, currentUser.name],
  );

  const toggleFollowUser = useCallback(
    (userId: string) => {
      if (!data) return;
      const following = data.followedUserIds.includes(userId);
      const followedUserIds = following
        ? data.followedUserIds.filter((id) => id !== userId)
        : [...data.followedUserIds, userId];
      persist({ ...data, followedUserIds });
    },
    [data, persist],
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      if (!data) return;
      persist({
        ...data,
        notifications: data.notifications.map((n) =>
          n.id === id ? { ...n, read: true } : n,
        ),
      });
    },
    [data, persist],
  );

  const markAllNotificationsRead = useCallback(() => {
    if (!data) return;
    persist({
      ...data,
      notifications: data.notifications.map((n) => ({ ...n, read: true })),
    });
  }, [data, persist]);

  const reportCampaign = useCallback((_campaignId: string) => {}, []);

  const getCampaignById = useCallback(
    (id: string) => data?.campaigns.find((c) => c.id === id),
    [data],
  );

  const getUserById = useCallback(
    (id: string) => data?.users.find((u) => u.id === id),
    [data],
  );

  const getSocietyById = useCallback(
    (id: string) => data?.societies.find((s) => s.id === id),
    [data],
  );

  const trendingThreshold = useMemo(() => {
    if (!data?.campaigns.length) return 0;
    const scores = data.campaigns
      .map((c) => c.likeCount + c.donorCount)
      .sort((a, b) => b - a);
    const idx = Math.floor(scores.length * 0.25);
    return scores[idx] ?? 0;
  }, [data]);

  const isCampaignTrending = useCallback(
    (campaign: Campaign) => campaign.likeCount + campaign.donorCount >= trendingThreshold,
    [trendingThreshold],
  );

  const getFeedCampaigns = useCallback(
    (mode: FeedMode = 'for_you') => {
      if (!data) return [];
      const followed = new Set(data.followedSocietyIds);
      let list = [...data.campaigns];

      if (mode === 'following') {
        list = list.filter((c) => c.societyId && followed.has(c.societyId));
      } else if (mode === 'urgent') {
        const now = Date.now();
        list = list
          .filter((c) => c.deadline && new Date(c.deadline).getTime() - now < 7 * 86400000)
          .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime());
        return list;
      }

      return list.sort((a, b) => {
        const aFollow = a.societyId && followed.has(a.societyId) ? 1 : 0;
        const bFollow = b.societyId && followed.has(b.societyId) ? 1 : 0;
        if (bFollow !== aFollow) return bFollow - aFollow;
        return b.likeCount + b.donorCount - (a.likeCount + a.donorCount);
      });
    },
    [data],
  );

  const getExploreCampaigns = useCallback(
    (opts?: { query?: string; category?: Category | 'All'; filter?: 'trending' | 'urgent' | 'all' }) => {
      if (!data) return [];
      let list = [...data.campaigns];
      const q = opts?.query?.trim().toLowerCase();
      if (q) {
        list = list.filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            c.societyName.toLowerCase().includes(q) ||
            c.campus.toLowerCase().includes(q),
        );
      }
      if (opts?.category && opts.category !== 'All') {
        list = list.filter((c) => c.category === opts.category);
      }
      if (opts?.filter === 'trending') {
        list.sort((a, b) => b.likeCount + b.donorCount - (a.likeCount + a.donorCount));
      } else if (opts?.filter === 'urgent') {
        const now = Date.now();
        list = list
          .filter((c) => c.deadline && new Date(c.deadline).getTime() - now < 7 * 86400000)
          .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime());
      }
      return list;
    },
    [data],
  );

  const getDonationsForCampaign = useCallback(
    (campaignId: string) =>
      (data?.donations ?? [])
        .filter((d) => d.campaignId === campaignId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [data],
  );

  const getNotifications = useCallback(
    () =>
      [...(data?.notifications ?? [])].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [data],
  );

  const getUnreadCount = useCallback(
    () => (data?.notifications ?? []).filter((n) => !n.read).length,
    [data],
  );

  const isLiked = useCallback(
    (id: string) => data?.likedCampaignIds.includes(id) ?? false,
    [data],
  );

  const isSaved = useCallback(
    (id: string) => data?.savedCampaignIds.includes(id) ?? false,
    [data],
  );

  const isFollowingSociety = useCallback(
    (id: string) => data?.followedSocietyIds.includes(id) ?? false,
    [data],
  );

  const getMyCampaigns = useCallback(
    () => (data?.campaigns ?? []).filter((c) => c.organizerId === data?.currentUserId),
    [data],
  );

  const getSavedCampaigns = useCallback(() => {
    if (!data) return [];
    const saved = new Set(data.savedCampaignIds);
    return data.campaigns.filter((c) => saved.has(c.id));
  }, [data]);

  const getSocietyStats = useCallback(
    (societyId: string) => {
      const society = data?.societies.find((s) => s.id === societyId);
      const campaigns = (data?.campaigns ?? []).filter((c) => c.societyId === societyId);
      return {
        followerCount: (society?.followerCount ?? 0) + (data?.followedSocietyIds.includes(societyId) ? 0 : 0),
        activeCampaigns: campaigns.length,
        totalRaised: campaigns.reduce((sum, c) => sum + c.raised, 0),
      };
    },
    [data],
  );

  const getSocietyActivity = useCallback(
    (societyId: string) => {
      const campaignIds = new Set(
        (data?.campaigns ?? []).filter((c) => c.societyId === societyId).map((c) => c.id),
      );
      const items: AppContextValue['getSocietyActivity'] extends (id: string) => infer R ? R : never = [];

      for (const d of data?.donations ?? []) {
        if (!campaignIds.has(d.campaignId)) continue;
        items.push({
          id: d.id,
          type: 'donation',
          title: d.donorName,
          body: `Donated £${d.amount} to ${d.campaignTitle}`,
          createdAt: d.createdAt,
          campaignId: d.campaignId,
        });
      }
      for (const campaign of data?.campaigns ?? []) {
        if (campaign.societyId !== societyId) continue;
        for (const u of campaign.updates) {
          items.push({
            id: u.id,
            type: 'update',
            title: u.title,
            body: u.body,
            createdAt: u.createdAt,
            campaignId: campaign.id,
          });
        }
      }

      return items.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    },
    [data],
  );

  const getSocietyTopSupporters = useCallback(
    (societyId: string) => {
      const campaignIds = new Set(
        (data?.campaigns ?? []).filter((c) => c.societyId === societyId).map((c) => c.id),
      );
      const totals = new Map<string, number>();
      for (const d of data?.donations ?? []) {
        if (!campaignIds.has(d.campaignId)) continue;
        totals.set(d.donorName, (totals.get(d.donorName) ?? 0) + d.amount);
      }
      return [...totals.entries()]
        .map(([name, amount]) => ({ name, amount }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 3);
    },
    [data],
  );

  const getActiveStories = useCallback((): Story[] => {
    const now = Date.now();
    const followed = new Set(data.followedSocietyIds);
    return (data.stories ?? [])
      .filter((s) => new Date(s.expiresAt).getTime() > now)
      .sort((a, b) => {
        const aFollowed = followed.has(a.societyId) ? 1 : 0;
        const bFollowed = followed.has(b.societyId) ? 1 : 0;
        if (aFollowed !== bFollowed) return bFollowed - aFollowed;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [data.followedSocietyIds, data.stories]);

  const isStoryViewed = useCallback(
    (storyId: string) => (data.viewedStoryIds ?? []).includes(storyId),
    [data.viewedStoryIds],
  );

  const markStoryViewed = useCallback(
    (storyId: string) => {
      if ((data.viewedStoryIds ?? []).includes(storyId)) return;
      void persist({
        ...data,
        viewedStoryIds: [...(data.viewedStoryIds ?? []), storyId],
      });
    },
    [data, persist],
  );

  const value = useMemo(
    (): AppContextValue => ({
      isLoading,
      isAuthenticated: authEmail !== null,
      authEmail,
      login,
      logout,
      perspective,
      canDonate,
      setPerspective,
      clearPerspective,
      data,
      currentUser,
      addCampaign,
      addDonation,
      toggleLike,
      toggleSave,
      toggleFollowSociety,
      toggleFollowUser,
      markNotificationRead,
      markAllNotificationsRead,
      reportCampaign,
      refreshData,
      getCampaignById,
      getUserById,
      getSocietyById,
      getFeedCampaigns,
      getExploreCampaigns,
      getDonationsForCampaign,
      getNotifications,
      getUnreadCount,
      isLiked,
      isSaved,
      isFollowingSociety,
      isCampaignTrending,
      getMyCampaigns,
      getSavedCampaigns,
      getSocietyStats,
      getSocietyActivity,
      getSocietyTopSupporters,
      getActiveStories,
      markStoryViewed,
      isStoryViewed,
    }),
    [
      isLoading,
      authEmail,
      login,
      logout,
      perspective,
      canDonate,
      setPerspective,
      clearPerspective,
      data,
      currentUser,
      addCampaign,
      addDonation,
      toggleLike,
      toggleSave,
      toggleFollowSociety,
      toggleFollowUser,
      markNotificationRead,
      markAllNotificationsRead,
      reportCampaign,
      refreshData,
      getCampaignById,
      getUserById,
      getSocietyById,
      getFeedCampaigns,
      getExploreCampaigns,
      getDonationsForCampaign,
      getNotifications,
      getUnreadCount,
      isLiked,
      isSaved,
      isFollowingSociety,
      isCampaignTrending,
      getMyCampaigns,
      getSavedCampaigns,
      getSocietyStats,
      getSocietyActivity,
      getSocietyTopSupporters,
      getActiveStories,
      markStoryViewed,
      isStoryViewed,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

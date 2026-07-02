export const CATEGORIES = [
  'Societies',
  'Sports',
  'Arts',
  'Travel',
  'Charity',
  'Events',
  'Equipment',
  'Emergency support',
  'Campus life',
] as const;

export type Category = (typeof CATEGORIES)[number];

export type User = {
  id: string;
  name: string;
  avatarUrl?: string;
  school: string;
  bio?: string;
  verified?: boolean;
};

export type Society = {
  id: string;
  name: string;
  campus: string;
  verified: boolean;
  imageUrl?: string;
  description?: string;
  followerCount?: number;
};

export type CampaignUpdate = {
  id: string;
  campaignId: string;
  title: string;
  body: string;
  createdAt: string;
};

export type Campaign = {
  id: string;
  title: string;
  shortDescription: string;
  story: string;
  whyItMatters?: string;
  organizerId: string;
  societyId?: string;
  societyName: string;
  campus: string;
  category: Category;
  goal: number;
  raised: number;
  donorCount: number;
  likeCount: number;
  saveCount: number;
  coverImageUrl: string;
  imageUrls: string[];
  beneficiary: string;
  deadline?: string;
  verified: boolean;
  tags: string[];
  updates: CampaignUpdate[];
  createdAt: string;
  featured?: boolean;
};

export type Donation = {
  id: string;
  campaignId: string;
  campaignTitle: string;
  donorName: string;
  donorId?: string;
  amount: number;
  message?: string;
  createdAt: string;
};

export type Comment = {
  id: string;
  campaignId: string;
  userId: string;
  userName: string;
  body: string;
  createdAt: string;
};

export type NotificationType =
  | 'donation'
  | 'follow'
  | 'comment'
  | 'milestone'
  | 'save';

export type Notification = {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  campaignId?: string;
  societyId?: string;
  userId?: string;
  read: boolean;
  createdAt: string;
};

export type BadgeId =
  | 'first_donation'
  | 'repeat_supporter'
  | 'campaign_launcher'
  | 'society_champion'
  | 'week_warrior';

export type UserEngagement = {
  supportStreak: number;
  lastEngagementDate: string;
  longestStreak: number;
  earnedBadges: BadgeId[];
};

export type FeedMode = 'for_you' | 'following' | 'urgent';

export type AppData = {
  currentUserId: string;
  users: User[];
  societies: Society[];
  campaigns: Campaign[];
  donations: Donation[];
  comments: Comment[];
  likedCampaignIds: string[];
  savedCampaignIds: string[];
  followedSocietyIds: string[];
  followedUserIds: string[];
  notifications: Notification[];
  engagement: UserEngagement;
};

export const MILESTONE_THRESHOLDS = [25, 50, 75, 100] as const;
export type MilestonePercent = (typeof MILESTONE_THRESHOLDS)[number];

export type CreateCampaignInput = Omit<
  Campaign,
  | 'id'
  | 'createdAt'
  | 'raised'
  | 'donorCount'
  | 'likeCount'
  | 'saveCount'
  | 'updates'
  | 'verified'
  | 'tags'
> & { tags?: string[] };

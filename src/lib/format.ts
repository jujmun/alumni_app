export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getPercent(raised: number, goal: number): number {
  if (goal <= 0) return 0;
  return Math.min(100, Math.round((raised / goal) * 100));
}

export function formatShortDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function timeAgo(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(isoDate).toLocaleDateString('en-GB', { month: 'short', day: 'numeric' });
}

export function formatDeadline(isoDate?: string): string | null {
  if (!isoDate) return null;
  const d = new Date(isoDate);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function isUrgent(deadline?: string, withinDays = 7): boolean {
  if (!deadline) return false;
  const diff = new Date(deadline).getTime() - Date.now();
  const days = diff / (1000 * 60 * 60 * 24);
  return days >= 0 && days <= withinDays;
}

export function daysUntil(deadline?: string): number | null {
  if (!deadline) return null;
  return Math.ceil((new Date(deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

export function isToday(isoDate: string): boolean {
  const d = new Date(isoDate);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

export function getLatestActivityDate(campaign: {
  createdAt: string;
  updates: { createdAt: string }[];
}): string {
  const dates = [campaign.createdAt, ...campaign.updates.map((u) => u.createdAt)];
  return dates.sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0];
}

export function campaignShareUrl(campaignId: string): string {
  return `alumniexpo://campaign/${campaignId}`;
}

export function campaignShareMessage(title: string, campaignId: string): string {
  return `Support "${title}" on Alma Matter\n${campaignShareUrl(campaignId)}`;
}

export function societyShareMessage(name: string, societyId: string): string {
  return `Follow ${name} on Alma Matter\nalumniexpo://society/${societyId}`;
}

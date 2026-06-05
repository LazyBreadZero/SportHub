import { differenceInDays, format, formatDistanceToNow, isPast, isWithinInterval, addDays } from 'date-fns';

export function daysUntil(date: Date | null | undefined): number | null {
  if (!date) return null;
  return differenceInDays(date, new Date());
}

export function daysAgo(date: Date | null | undefined): number | null {
  if (!date) return null;
  return differenceInDays(new Date(), date);
}

export function isOverdue(date: Date | null | undefined): boolean {
  if (!date) return false;
  return isPast(date);
}

export function isUpcomingSoon(date: Date | null | undefined, withinDays: number = 30): boolean {
  if (!date) return false;
  const now = new Date();
  return isWithinInterval(date, { start: now, end: addDays(now, withinDays) });
}

export function formatDate(date: Date | null | undefined): string {
  if (!date) return '—';
  return format(date, 'dd MMM yyyy');
}

export function formatDateShort(date: Date | null | undefined): string {
  if (!date) return '—';
  return format(date, 'dd MMM');
}

export function formatRelative(date: Date | null | undefined): string {
  if (!date) return '—';
  return formatDistanceToNow(date, { addSuffix: true });
}

export function serviceCountdown(date: Date | null | undefined): { label: string; urgency: 'ready' | 'upcoming' | 'overdue' | 'none' } {
  if (!date) return { label: 'No service scheduled', urgency: 'none' };
  const days = daysUntil(date);
  if (days === null) return { label: 'No service scheduled', urgency: 'none' };
  if (days < 0) return { label: `${Math.abs(days)}d overdue`, urgency: 'overdue' };
  if (days === 0) return { label: 'Due today', urgency: 'overdue' };
  if (days <= 30) return { label: `${days}d remaining`, urgency: 'upcoming' };
  return { label: `${days}d remaining`, urgency: 'ready' };
}

import { isOverdue, isUpcomingSoon, daysUntil } from './dates';

export type UrgencyLevel = 'critical' | 'overdue' | 'upcoming' | 'warning' | 'ready';

interface StatusableItem {
  status: string;
  condition: string;
  nextServiceDueAt: Date | null;
  warrantyExpiry: Date | null;
}

export function deriveUrgency(item: StatusableItem): UrgencyLevel {
  if (item.status === 'Broken' || item.status === 'Missing') return 'critical';
  if (item.condition === 'Unsafe' || item.condition === 'Needs repair') return 'critical';
  if (isServiceOverdue(item)) return 'overdue';
  if (isServiceUpcomingSoon(item, 30)) return 'upcoming';
  if (isWarrantyExpiringSoon(item, 60)) return 'warning';
  return 'ready';
}

export function isServiceOverdue(item: { nextServiceDueAt: Date | null }): boolean {
  return isOverdue(item.nextServiceDueAt);
}

export function isServiceUpcomingSoon(item: { nextServiceDueAt: Date | null }, withinDays: number = 30): boolean {
  return isUpcomingSoon(item.nextServiceDueAt, withinDays);
}

export function isWarrantyExpiringSoon(item: { warrantyExpiry: Date | null }, withinDays: number = 60): boolean {
  return isUpcomingSoon(item.warrantyExpiry, withinDays);
}

export function calculateItemReadiness(item: StatusableItem): number {
  if (item.status === 'Broken' || item.status === 'Missing' || item.status === 'Retired') return 0;
  if (item.condition === 'Unsafe') return 0;
  
  let score = 100;
  
  if (item.condition === 'Needs repair') score -= 40;
  else if (item.condition === 'Worn') score -= 10;
  
  if (isServiceOverdue(item)) score -= 30;
  else if (isServiceUpcomingSoon(item, 14)) score -= 15;
  else if (isServiceUpcomingSoon(item, 30)) score -= 5;
  
  if (item.status === 'Needs service') score -= 20;
  if (item.status === 'Loaned out') score -= 50;
  
  return Math.max(0, Math.min(100, score));
}

export function calculateVaultHealth(items: StatusableItem[]): number {
  if (items.length === 0) return 100;
  const total = items.reduce((sum, item) => sum + calculateItemReadiness(item), 0);
  return Math.round(total / items.length);
}

export interface TripReadinessResult {
  score: number;
  totalRequired: number;
  readyCount: number;
  missingItems: string[];
  overdueItems: string[];
  brokenItems: string[];
}

export function calculateTripReadiness(
  requiredItems: Array<StatusableItem & { name: string }>
): TripReadinessResult {
  const totalRequired = requiredItems.length;
  if (totalRequired === 0) return { score: 100, totalRequired: 0, readyCount: 0, missingItems: [], overdueItems: [], brokenItems: [] };
  
  const missingItems: string[] = [];
  const overdueItems: string[] = [];
  const brokenItems: string[] = [];
  let readyCount = 0;
  
  for (const item of requiredItems) {
    if (item.status === 'Missing') { missingItems.push(item.name); continue; }
    if (item.status === 'Broken') { brokenItems.push(item.name); continue; }
    if (isServiceOverdue(item)) { overdueItems.push(item.name); continue; }
    readyCount++;
  }
  
  const score = Math.round((readyCount / totalRequired) * 100);
  return { score, totalRequired, readyCount, missingItems, overdueItems, brokenItems };
}

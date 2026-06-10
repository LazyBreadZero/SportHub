import { z } from 'zod';
import { differenceInCalendarDays, format } from 'date-fns';
import { SPACE_KEYS, type ItemKind, type SpaceKey } from './spaces';

/* Pure domain engines for the Life Vault. Everything here runs on the
   server (app/page.tsx) AND on the client (optimistic recomputation in
   VaultProvider), so it must stay deterministic and side-effect free. */

// ─── Types (serialization-safe mirrors of the Prisma shapes) ──────────

export interface VaultCategory {
  id: string;
  space: string;
  name: string;
  slug: string;
  icon: string;
  sortOrder: number;
  /** Client-only: category is an optimistic ghost awaiting the SQLite write. */
  pending?: boolean;
}

export interface GearFacts {
  brand?: string | null;
  model?: string | null;
  serialNumber?: string | null;
  condition?: string | null;
  storageLocation?: string | null;
  serviceDueAt?: Date | null;
  lastServicedAt?: Date | null;
}

export interface DocumentFacts {
  documentNumber?: string | null;
  issuer?: string | null;
  issuedAt?: Date | null;
  expiresAt?: Date | null;
  location?: string | null;
  renewalUrl?: string | null;
}

export interface SubscriptionFacts {
  provider?: string | null;
  price?: number | null;
  billingCycle?: string | null;
  nextBillingAt?: Date | null;
  autoRenews?: boolean | null;
  cancelUrl?: string | null;
}

export interface VaultItem {
  id: string;
  name: string;
  kind: ItemKind | string;
  status: string; // 'Active' | 'Wishlist' | 'Archived'
  flagged: boolean;
  notes?: string | null;
  value?: number | null;
  currency?: string;
  acquiredAt?: Date | null;
  categoryId: string;
  gear?: GearFacts | null;
  document?: DocumentFacts | null;
  subscription?: SubscriptionFacts | null;
  pending?: boolean;
}

// ─── Validation schemas (shared by the Forge and the Server Actions) ──

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use the date picker')
  .optional()
  .or(z.literal('').transform(() => undefined));

const money = z.preprocess(
  (v) => (v === '' || v == null ? undefined : v),
  z.coerce.number().nonnegative('Must be positive').optional()
);

export const forgeSchema = z.object({
  space: z.enum(SPACE_KEYS),
  name: z.string().trim().min(1, 'Give it a name').max(120, 'Keep the name under 120 characters'),
  categoryName: z.string().trim().min(1, 'Pick or create a category').max(40, 'Keep it under 40 characters'),
  categoryIcon: z.string().trim().max(40).optional(),
  wishlist: z.boolean().optional(),
  // Quick facts — everything else is edited inline later
  brand: z.string().trim().max(60).optional(),
  value: money,
  expiresAt: isoDate,
  location: z.string().trim().max(120).optional(),
  price: money,
  billingCycle: z.enum(['monthly', 'quarterly', 'yearly']).optional(),
  nextBillingAt: isoDate,
});

export type ForgeInput = z.infer<typeof forgeSchema>;

export const updateSchema = z.object({
  status: z.enum(['Active', 'Wishlist', 'Archived']).optional(),
  flagged: z.boolean().optional(),
  notes: z.string().trim().max(500, 'Keep notes under 500 characters').optional(),
  value: money,
  gear: z
    .object({
      brand: z.string().trim().max(60).optional(),
      condition: z.enum(['New', 'Excellent', 'Good', 'Worn', 'Needs repair']).optional(),
      storageLocation: z.string().trim().max(120).optional(),
      serviceDueAt: isoDate,
    })
    .optional(),
  document: z
    .object({
      issuer: z.string().trim().max(80).optional(),
      documentNumber: z.string().trim().max(60).optional(),
      expiresAt: isoDate,
      location: z.string().trim().max(120).optional(),
    })
    .optional(),
  subscription: z
    .object({
      provider: z.string().trim().max(60).optional(),
      price: money,
      billingCycle: z.enum(['monthly', 'quarterly', 'yearly']).optional(),
      nextBillingAt: isoDate,
      autoRenews: z.boolean().optional(),
    })
    .optional(),
});

export type UpdateInput = z.infer<typeof updateSchema>;

export function slugifyCategory(space: string, name: string): string {
  return `${space}-${name}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export function toDate(iso: string | undefined): Date | undefined {
  return iso ? new Date(`${iso}T00:00:00.000Z`) : undefined;
}

// ─── Urgency engine ────────────────────────────────────────────────────

export type UrgencyLevel = 'critical' | 'warning' | 'ok';

export interface Urgency {
  level: UrgencyLevel;
  /** Compact mono readout for the right edge of a row, e.g. "EXP 30 AUG 26". */
  metric: string;
  dueAt: Date | null;
}

const fmt = (d: Date) => format(d, 'dd MMM yy').toUpperCase();

export function urgencyOf(item: VaultItem, now: Date = new Date()): Urgency {
  if (item.status === 'Wishlist') return { level: 'ok', metric: 'PLANNED', dueAt: null };
  if (item.status === 'Archived') return { level: 'ok', metric: 'ARCHIVED', dueAt: null };

  if (item.kind === 'document') {
    const exp = item.document?.expiresAt ?? null;
    if (exp) {
      const days = differenceInCalendarDays(exp, now);
      if (days < 0) return { level: 'critical', metric: `EXPIRED ${fmt(exp)}`, dueAt: exp };
      if (days <= 90) return { level: 'warning', metric: `EXP ${fmt(exp)}`, dueAt: exp };
    }
    if (item.flagged) return { level: 'warning', metric: 'FLAGGED', dueAt: null };
    return { level: 'ok', metric: exp ? `VALID → ${fmt(exp)}` : 'NO EXPIRY', dueAt: exp };
  }

  if (item.kind === 'subscription') {
    const next = item.subscription?.nextBillingAt ?? null;
    const price = item.subscription?.price;
    const cycle = item.subscription?.billingCycle ?? 'monthly';
    const base = price != null ? `€${price}/${cycle === 'yearly' ? 'YR' : cycle === 'quarterly' ? 'QT' : 'MO'}` : 'ACTIVE';
    if (next) {
      const days = differenceInCalendarDays(next, now);
      if (item.subscription?.autoRenews === false && days <= 30) {
        return { level: days < 0 ? 'critical' : 'warning', metric: days < 0 ? `LAPSED ${fmt(next)}` : `ENDS ${fmt(next)}`, dueAt: next };
      }
      if (days >= 0 && days <= 14) return { level: 'warning', metric: days === 0 ? 'RENEWS TODAY' : `RENEWS ${days}D`, dueAt: next };
    }
    if (item.flagged) return { level: 'warning', metric: 'FLAGGED', dueAt: next };
    return { level: 'ok', metric: base, dueAt: next };
  }

  // gear
  const due = item.gear?.serviceDueAt ?? null;
  if (due) {
    const days = differenceInCalendarDays(due, now);
    if (days < 0) return { level: 'critical', metric: 'SERVICE OVERDUE', dueAt: due };
    if (days <= 30) return { level: 'warning', metric: `SERVICE ${fmt(due)}`, dueAt: due };
  }
  if (item.gear?.condition === 'Needs repair') return { level: 'critical', metric: 'NEEDS REPAIR', dueAt: due };
  if (item.flagged) return { level: 'warning', metric: 'FLAGGED', dueAt: due };
  return { level: 'ok', metric: (item.gear?.condition ?? 'READY').toUpperCase(), dueAt: due };
}

// ─── Metrics engines ──────────────────────────────────────────────────

export interface SpaceMetrics {
  headline: string;
  headlineLabel: string;
  sub: string;
  attentionCount: number;
}

const isCounted = (i: VaultItem) => i.status === 'Active';

export function monthlyBurn(items: VaultItem[]): number {
  return items.reduce((acc, i) => {
    if (i.kind !== 'subscription' || !isCounted(i) || i.subscription?.price == null) return acc;
    const p = i.subscription.price;
    const c = i.subscription.billingCycle;
    return acc + (c === 'yearly' ? p / 12 : c === 'quarterly' ? p / 3 : p);
  }, 0);
}

export function deriveSpaceMetrics(space: SpaceKey, items: VaultItem[], now: Date = new Date()): SpaceMetrics {
  const counted = items.filter(isCounted);
  const attention = counted.filter((i) => urgencyOf(i, now).level !== 'ok');

  if (space === 'documents') {
    const expiring = attention.length;
    const next = counted
      .map((i) => i.document?.expiresAt)
      .filter((d): d is Date => !!d && d >= now)
      .sort((a, b) => a.getTime() - b.getTime())[0];
    return {
      headline: `${counted.length - expiring}/${counted.length}`,
      headlineLabel: 'IN GOOD STANDING',
      sub: next ? `NEXT EXPIRY ${fmt(next)}` : 'NO UPCOMING EXPIRY',
      attentionCount: expiring,
    };
  }

  if (space === 'subscriptions') {
    const burn = monthlyBurn(items);
    const next = counted
      .map((i) => i.subscription?.nextBillingAt)
      .filter((d): d is Date => !!d && d >= now)
      .sort((a, b) => a.getTime() - b.getTime())[0];
    return {
      headline: `€${burn.toFixed(2).replace(/\.00$/, '')}`,
      headlineLabel: 'MONTHLY BURN',
      sub: next ? `NEXT CHARGE ${fmt(next)}` : 'NO UPCOMING CHARGES',
      attentionCount: attention.length,
    };
  }

  const ready = counted.filter((i) => urgencyOf(i, now).level === 'ok').length;
  return {
    headline: counted.length > 0 ? `${Math.round((ready / counted.length) * 100)}%` : '100%',
    headlineLabel: 'READINESS',
    sub: `${counted.length} ACTIVE · ${items.length - counted.length} PLANNED`,
    attentionCount: attention.length,
  };
}

export interface GlobalMetrics {
  totalValue: number;
  monthlyBurn: number;
  trackedCount: number;
  attentionCount: number;
  nextDeadline: { date: Date; label: string } | null;
}

export function deriveGlobalMetrics(items: VaultItem[], now: Date = new Date()): GlobalMetrics {
  const counted = items.filter(isCounted);
  const urgencies = counted.map((i) => ({ item: i, urgency: urgencyOf(i, now) }));

  const upcoming = urgencies
    .filter((u) => u.urgency.dueAt !== null && u.urgency.level !== 'ok')
    .sort((a, b) => a.urgency.dueAt!.getTime() - b.urgency.dueAt!.getTime())[0];

  return {
    totalValue: counted.reduce((acc, i) => acc + (i.value ?? 0), 0),
    monthlyBurn: monthlyBurn(items),
    trackedCount: counted.length,
    attentionCount: urgencies.filter((u) => u.urgency.level !== 'ok').length,
    nextDeadline: upcoming?.urgency.dueAt ? { date: upcoming.urgency.dueAt, label: upcoming.item.name } : null,
  };
}

// ─── Attention feed ────────────────────────────────────────────────────

export interface AttentionEntry {
  item: VaultItem;
  category: VaultCategory | null;
  urgency: Urgency;
}

export function deriveAttention(items: VaultItem[], categories: VaultCategory[], now: Date = new Date()): AttentionEntry[] {
  const byId = new Map(categories.map((c) => [c.id, c]));
  return items
    .filter(isCounted)
    .map((item) => ({ item, category: byId.get(item.categoryId) ?? null, urgency: urgencyOf(item, now) }))
    .filter((e) => e.urgency.level !== 'ok')
    .sort((a, b) => {
      if (a.urgency.level !== b.urgency.level) return a.urgency.level === 'critical' ? -1 : 1;
      const at = a.urgency.dueAt?.getTime() ?? Infinity;
      const bt = b.urgency.dueAt?.getTime() ?? Infinity;
      return at - bt;
    });
}

export const formatMoney = (n: number) =>
  `€${n.toLocaleString('en-IE', { maximumFractionDigits: 0 })}`;

export const formatDay = fmt;

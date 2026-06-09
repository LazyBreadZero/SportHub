import { z } from 'zod';
import { EQUIPMENT_STATUSES, CONDITION_GRADES } from './constants';

/* Shared domain logic for the Orbital Vault.
   Runs on the server (app/page.tsx prefetch) AND on the client
   (VaultProvider derives nodes from optimistic state), so it must
   stay pure and deterministic — no Math.random(), no Date.now(). */

export const gearInputSchema = z.object({
  name: z.string().trim().min(1, 'Give the item a name').max(120, 'Keep the name under 120 characters'),
  sport: z.string().trim().min(1, 'Which sport does it belong to?').max(60, 'Keep the sport under 60 characters'),
  brand: z.string().trim().max(60).optional(),
  category: z.string().trim().min(1).max(60).default('Gear'),
  condition: z.enum(CONDITION_GRADES).default('New'),
  status: z.enum(EQUIPMENT_STATUSES).default('Ready'),
});

export type GearInput = z.infer<typeof gearInputSchema>;

export interface VaultItem {
  id: string;
  name: string;
  sport: string;
  brand: string | null;
  model?: string | null;
  category: string;
  condition: string;
  status: string;
  notes?: string | null;
  purchaseDate: Date | null;
  purchasePrice: number | null;
  /** Client-only flag: item is an optimistic ghost awaiting SQLite confirmation. */
  pending?: boolean;
}

export interface SportNode {
  id: string;
  name: string;
  image: string;
  itemsCount: number;
  readiness: number;
  needsService: boolean;
  x: number;
  y: number;
  delay: number;
  equipment: VaultItem[];
  pending: boolean;
}

export interface VaultStatsData {
  totalItems: number;
  totalValue: number;
  globalReadiness: number;
  sportsCount: number;
}

// Map specific sports to their respective hero assets and structured columns
const SPORT_ASSETS: Record<string, { image: string; x: number; y: number; delay: number }> = {
  // LEFT COLUMN (Winter / Mountain)
  'Snowsports': { image: '/assets/sports/snowboard.png', x: -45, y: -45, delay: 0 },
  'Mountaineering': { image: '/assets/sports/mountaineering.png', x: -45, y: -15, delay: 0.1 },
  'Hiking': { image: '/assets/sports/hiking.png', x: -45, y: 15, delay: 0.2 },
  'Bouldering': { image: '/assets/sports/bouldering.png', x: -45, y: 45, delay: 0.3 },

  // RIGHT COLUMNS (Summer / Water / Court)
  // Sub-column 1
  'Cycling': { image: '/assets/sports/cycling.png', x: 35, y: -45, delay: 0.4 },
  'Tennis': { image: '/assets/sports/tennis.png', x: 35, y: -15, delay: 0.5 },
  'Golf': { image: '/assets/sports/golf.png', x: 35, y: 15, delay: 0.6 },
  'Action Camera': { image: '/assets/sports/camera.png', x: 35, y: 45, delay: 0.7 },

  // Sub-column 2
  'E-Foil': { image: '/assets/sports/efoil.png', x: 60, y: -45, delay: 0.8 },
  'Surfing': { image: '/assets/sports/surfing.png', x: 60, y: -15, delay: 0.9 },
  'Kite-Surfing': { image: '/assets/sports/kitesurfing.png', x: 60, y: 15, delay: 1.0 },
  'Wakeboarding': { image: '/assets/sports/wakeboarding.png', x: 60, y: 45, delay: 1.1 },
  'Spikeball': { image: '/assets/sports/spikeball.png', x: 47, y: -65, delay: 1.2 },
};

const FALLBACK_IMAGE = '/assets/sports/camera.png';

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (Math.imul(31, hash) + value.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

/* Unknown sports land on a stable orbit ring derived from their name,
   so a node never teleports between renders or revalidations. */
function orbitalSlotFor(sport: string): { image: string; x: number; y: number; delay: number } {
  const known = SPORT_ASSETS[sport];
  if (known) return known;

  const hash = hashString(sport.toLowerCase());
  const angle = (hash % 360) * (Math.PI / 180);
  return {
    image: FALLBACK_IMAGE,
    x: Math.round(Math.cos(angle) * 38),
    y: Math.round(Math.sin(angle) * 30),
    delay: (hash % 6) / 10,
  };
}

export function slugifySport(sport: string): string {
  return sport.toLowerCase().replace(/[^a-z0-9]/g, '-');
}

export function deriveNodes(items: VaultItem[]): SportNode[] {
  // Group case-insensitively so "cycling" and "Cycling" share one orbital node
  const sportsMap = new Map<string, { displayName: string; items: VaultItem[] }>();

  for (const item of items) {
    const key = item.sport.trim().toLowerCase();
    const entry = sportsMap.get(key);
    if (entry) {
      entry.items.push(item);
    } else {
      sportsMap.set(key, { displayName: item.sport.trim(), items: [item] });
    }
  }

  return Array.from(sportsMap.values()).map(({ displayName, items: sportItems }) => {
    const slot = orbitalSlotFor(displayName);
    const readyCount = sportItems.filter(i => i.status === 'Ready').length;

    return {
      id: slugifySport(displayName),
      name: displayName,
      image: slot.image,
      itemsCount: sportItems.length,
      readiness: Math.round((readyCount / sportItems.length) * 100),
      needsService: sportItems.some(i => i.status === 'Needs service'),
      x: slot.x,
      y: slot.y,
      delay: slot.delay,
      equipment: sportItems,
      pending: sportItems.every(i => i.pending === true),
    };
  });
}

export function deriveStats(items: VaultItem[]): VaultStatsData {
  const totalItems = items.length;
  const totalValue = items.reduce((acc, item) => acc + (item.purchasePrice ?? 0), 0);
  const readyItems = items.filter(i => i.status === 'Ready').length;

  return {
    totalItems,
    totalValue,
    globalReadiness: totalItems > 0 ? Math.round((readyItems / totalItems) * 100) : 100,
    sportsCount: new Set(items.map(i => i.sport.trim().toLowerCase())).size,
  };
}

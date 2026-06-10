import { createElement } from 'react';
import {
  Bike,
  Box,
  Camera,
  CircleDot,
  Cloud,
  CreditCard,
  Dumbbell,
  FileText,
  Flag,
  Footprints,
  Globe,
  GraduationCap,
  HeartPulse,
  IdCard,
  KeyRound,
  Landmark,
  Mountain,
  Music,
  Newspaper,
  Package,
  ScrollText,
  ShieldCheck,
  Smartphone,
  Snowflake,
  Stamp,
  Tent,
  Tv,
  Waves,
  type LucideIcon,
  type LucideProps,
} from 'lucide-react';

/* Category icons are stored in SQLite as kebab-case keys and resolved
   here, so the database stays free of presentation concerns. */
const REGISTRY: Record<string, LucideIcon> = {
  'bike': Bike,
  'box': Box,
  'camera': Camera,
  'circle-dot': CircleDot,
  'cloud': Cloud,
  'credit-card': CreditCard,
  'dumbbell': Dumbbell,
  'file-text': FileText,
  'flag': Flag,
  'footprints': Footprints,
  'globe': Globe,
  'graduation-cap': GraduationCap,
  'heart-pulse': HeartPulse,
  'id-card': IdCard,
  'key-round': KeyRound,
  'landmark': Landmark,
  'mountain': Mountain,
  'music': Music,
  'newspaper': Newspaper,
  'package': Package,
  'scroll-text': ScrollText,
  'shield-check': ShieldCheck,
  'smartphone': Smartphone,
  'snowflake': Snowflake,
  'stamp': Stamp,
  'tent': Tent,
  'tv': Tv,
  'waves': Waves,
};

export function iconFor(key: string): LucideIcon {
  return REGISTRY[key] ?? Box;
}

/* Renderer for DB-stored icon keys. Uses createElement so callers never
   assign a component variable mid-render (react-hooks/static-components). */
export function VaultIcon({ name, ...props }: { name: string } & LucideProps) {
  return createElement(iconFor(name), props);
}

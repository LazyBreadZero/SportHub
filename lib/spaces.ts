export type SpaceKey = 'gear' | 'documents' | 'subscriptions';
export type ItemKind = 'gear' | 'document' | 'subscription';

export interface SpaceDef {
  key: SpaceKey;
  kind: ItemKind;
  label: string;
  shortLabel: string;
  /** Curated lucide icon keys offered when forging a new category in this space. */
  iconChoices: string[];
  defaultIcon: string;
}

export const SPACES: SpaceDef[] = [
  {
    key: 'gear',
    kind: 'gear',
    label: 'Physical Gear',
    shortLabel: 'Gear',
    iconChoices: ['snowflake', 'bike', 'waves', 'mountain', 'flag', 'circle-dot', 'camera', 'dumbbell', 'tent', 'footprints'],
    defaultIcon: 'package',
  },
  {
    key: 'documents',
    kind: 'document',
    label: 'Identity & Documents',
    shortLabel: 'Documents',
    iconChoices: ['id-card', 'scroll-text', 'shield-check', 'file-text', 'graduation-cap', 'stamp', 'key-round', 'landmark'],
    defaultIcon: 'file-text',
  },
  {
    key: 'subscriptions',
    kind: 'subscription',
    label: 'Subscriptions & Vaults',
    shortLabel: 'Subscriptions',
    iconChoices: ['heart-pulse', 'cloud', 'globe', 'credit-card', 'tv', 'music', 'smartphone', 'newspaper'],
    defaultIcon: 'credit-card',
  },
];

export const SPACE_KEYS = ['gear', 'documents', 'subscriptions'] as const;

export function spaceDef(key: SpaceKey): SpaceDef {
  return SPACES.find((s) => s.key === key) ?? SPACES[0];
}

export function kindOf(space: SpaceKey): ItemKind {
  return spaceDef(space).kind;
}

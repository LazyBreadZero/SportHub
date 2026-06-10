'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useOptimistic,
  useState,
  useTransition,
  type ReactNode,
} from 'react';
import { Toaster, toast } from 'sonner';
import { useTheme } from 'next-themes';
import { addItem } from '@/app/actions';
import { kindOf, spaceDef, type SpaceKey } from '@/lib/spaces';
import { slugifyCategory, toDate, type ForgeInput, type VaultCategory, type VaultItem } from '@/lib/vault';

interface VaultState {
  items: VaultItem[];
  categories: VaultCategory[];
}

interface VaultContextValue extends VaultState {
  isPending: boolean;
  forgeItem: (input: ForgeInput) => void;

  activeSpace: SpaceKey;
  setActiveSpace: (space: SpaceKey) => void;
  selectedCategorySlug: string | null;
  setSelectedCategorySlug: (slug: string | null) => void;
  expandedItemId: string | null;
  setExpandedItemId: (id: string | null) => void;
  forgeOpen: boolean;
  setForgeOpen: (open: boolean) => void;
  /** Jump from anywhere (e.g. an attention row) to a concrete entry. */
  navigateToItem: (space: SpaceKey, categorySlug: string, itemId: string) => void;
}

const VaultContext = createContext<VaultContextValue | null>(null);

export function useVault(): VaultContextValue {
  const context = useContext(VaultContext);
  if (!context) throw new Error('useVault must be used inside <VaultProvider>');
  return context;
}

function createTempId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

type OptimisticAdd = { item: VaultItem; category?: VaultCategory };

export function VaultProvider({
  initialItems,
  initialCategories,
  children,
}: {
  initialItems: VaultItem[];
  initialCategories: VaultCategory[];
  children: ReactNode;
}) {
  const { resolvedTheme } = useTheme();
  const [isPending, startTransition] = useTransition();

  const base = useMemo<VaultState>(
    () => ({ items: initialItems, categories: initialCategories }),
    [initialItems, initialCategories]
  );

  /* When the action settles, revalidatePath('/') streams a fresh RSC
     payload, `base` updates, and ghosts reconcile into real rows — or
     dissolve if the write failed. Selection is slug-based, so a ghost
     category survives the id swap on reconciliation. */
  const [optimistic, applyOptimistic] = useOptimistic(base, (state: VaultState, add: OptimisticAdd) => ({
    items: [...state.items, add.item],
    categories: add.category ? [...state.categories, add.category] : state.categories,
  }));

  const [activeSpace, setActiveSpace] = useState<SpaceKey>('gear');
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string | null>(null);
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [forgeOpen, setForgeOpen] = useState(false);

  const forgeItem = useCallback(
    (input: ForgeInput) => {
      const slug = slugifyCategory(input.space, input.categoryName);
      const existing = optimistic.categories.find((c) => c.slug === slug);
      const kind = kindOf(input.space);

      const ghostCategory: VaultCategory | undefined = existing
        ? undefined
        : {
            id: createTempId('pending-cat'),
            space: input.space,
            name: input.categoryName.trim(),
            slug,
            icon: input.categoryIcon || spaceDef(input.space).defaultIcon,
            sortOrder: 99,
            pending: true,
          };

      const ghost: VaultItem = {
        id: createTempId('pending'),
        name: input.name.trim(),
        kind,
        status: input.wishlist ? 'Wishlist' : 'Active',
        flagged: false,
        notes: null,
        value: input.value ?? null,
        currency: 'EUR',
        acquiredAt: null,
        categoryId: existing?.id ?? ghostCategory!.id,
        gear: kind === 'gear' ? { brand: input.brand || null, condition: 'Good' } : null,
        document:
          kind === 'document'
            ? { expiresAt: toDate(input.expiresAt) ?? null, location: input.location || null }
            : null,
        subscription:
          kind === 'subscription'
            ? {
                price: input.price ?? null,
                billingCycle: input.billingCycle ?? 'monthly',
                nextBillingAt: toDate(input.nextBillingAt) ?? null,
                autoRenews: true,
              }
            : null,
        pending: true,
      };

      startTransition(async () => {
        applyOptimistic({ item: ghost, category: ghostCategory });
        try {
          const result = await addItem(input);
          if (result.ok) {
            toast.success(`${ghost.name} logged into the vault`);
          } else {
            toast.error('Quick-Log failed', { description: result.error });
          }
        } catch {
          toast.error('Quick-Log failed', {
            description: 'Connection to the vault was lost. The entry was not saved.',
          });
        }
      });
    },
    [applyOptimistic, optimistic.categories]
  );

  const navigateToItem = useCallback((space: SpaceKey, categorySlug: string, itemId: string) => {
    setActiveSpace(space);
    setSelectedCategorySlug(categorySlug);
    setExpandedItemId(itemId);
  }, []);

  const value = useMemo<VaultContextValue>(
    () => ({
      items: optimistic.items,
      categories: optimistic.categories,
      isPending,
      forgeItem,
      activeSpace,
      setActiveSpace,
      selectedCategorySlug,
      setSelectedCategorySlug,
      expandedItemId,
      setExpandedItemId,
      forgeOpen,
      setForgeOpen,
      navigateToItem,
    }),
    [optimistic, isPending, forgeItem, activeSpace, selectedCategorySlug, expandedItemId, forgeOpen, navigateToItem]
  );

  return (
    <VaultContext.Provider value={value}>
      {children}
      <Toaster
        position="bottom-center"
        theme={resolvedTheme === 'light' ? 'light' : 'dark'}
        toastOptions={{
          classNames: {
            toast: '!bg-elevated !border-edge !text-foreground !rounded-xl font-mono text-xs !shadow-2xl',
          },
        }}
      />
    </VaultContext.Provider>
  );
}

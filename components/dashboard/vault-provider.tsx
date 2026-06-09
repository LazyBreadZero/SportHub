'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useOptimistic,
  useTransition,
  type ReactNode,
} from 'react';
import { useMotionValue, useReducedMotion, type MotionValue } from 'motion/react';
import { Toaster, toast } from 'sonner';
import { useTheme } from 'next-themes';
import { addEquipment } from '@/app/actions';
import {
  deriveNodes,
  deriveStats,
  type GearInput,
  type SportNode,
  type VaultItem,
  type VaultStatsData,
} from '@/lib/vault';

interface VaultContextValue {
  items: VaultItem[];
  nodes: SportNode[];
  stats: VaultStatsData;
  isPending: boolean;
  logGear: (input: GearInput) => void;
  /** Normalized cursor position (-1..1), shared by every parallax consumer. */
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
}

const VaultContext = createContext<VaultContextValue | null>(null);

export function useVault(): VaultContextValue {
  const context = useContext(VaultContext);
  if (!context) throw new Error('useVault must be used inside <VaultProvider>');
  return context;
}

function createTempId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `pending-${crypto.randomUUID()}`;
  }
  return `pending-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function VaultProvider({
  initialItems,
  children,
}: {
  initialItems: VaultItem[];
  children: ReactNode;
}) {
  const { resolvedTheme } = useTheme();
  const [isPending, startTransition] = useTransition();

  /* When the action settles, revalidatePath('/') streams a fresh RSC payload,
     `initialItems` updates, and the ghost is replaced by the real row — or
     reverts automatically if the write failed. */
  const [optimisticItems, applyOptimistic] = useOptimistic(
    initialItems,
    (state: VaultItem[], ghost: VaultItem) => [...state, ghost]
  );

  const logGear = useCallback(
    (input: GearInput) => {
      const ghost: VaultItem = {
        id: createTempId(),
        name: input.name,
        sport: input.sport,
        brand: input.brand || null,
        model: null,
        category: input.category,
        condition: input.condition,
        status: input.status,
        notes: null,
        purchaseDate: new Date(),
        purchasePrice: null,
        pending: true,
      };

      startTransition(async () => {
        applyOptimistic(ghost);
        try {
          const result = await addEquipment(input);
          if (result.ok) {
            toast.success(`${input.name} logged into the vault`);
          } else {
            toast.error('Quick-Log failed', { description: result.error });
          }
        } catch {
          toast.error('Quick-Log failed', {
            description: 'Connection to the vault was lost. The item was not saved.',
          });
        }
      });
    },
    [applyOptimistic]
  );

  const nodes = useMemo(() => deriveNodes(optimisticItems), [optimisticItems]);
  const stats = useMemo(() => deriveStats(optimisticItems), [optimisticItems]);

  // One global pointer listener feeds every parallax spring in the scene
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;
    const handlePointerMove = (e: PointerEvent) => {
      mouseX.set((e.clientX / window.innerWidth) * 2 - 1);
      mouseY.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [prefersReducedMotion, mouseX, mouseY]);

  const value = useMemo(
    () => ({ items: optimisticItems, nodes, stats, isPending, logGear, mouseX, mouseY }),
    [optimisticItems, nodes, stats, isPending, logGear, mouseX, mouseY]
  );

  return (
    <VaultContext.Provider value={value}>
      {children}
      <Toaster
        position="bottom-center"
        theme={resolvedTheme === 'light' ? 'light' : 'dark'}
        toastOptions={{
          classNames: {
            toast: 'glass-panel !bg-surface/80 !border-border !text-foreground font-mono text-sm',
          },
        }}
      />
    </VaultContext.Provider>
  );
}

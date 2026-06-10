'use client';

import { useMemo } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { VaultIcon } from '@/lib/icons';
import { deriveAttention } from '@/lib/vault';
import type { SpaceKey } from '@/lib/spaces';
import { useVault } from './vault-provider';

export function AttentionFeed() {
  const { items, categories, navigateToItem } = useVault();
  const entries = useMemo(() => deriveAttention(items, categories), [items, categories]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center justify-between px-6 pb-4 pt-6">
        <div className="flex items-center gap-3">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.3em] text-secondary">Attention</h2>
          {entries.length > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-warn/10 px-1.5 font-mono text-[9px] text-warn shadow-[0_0_0_1px_hsl(var(--gv-warn)/0.35)] tabular-nums">
              {entries.length}
            </span>
          )}
        </div>
        <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">Deadlines · Service · Renewals</p>
      </div>

      {entries.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-muted">
          <CheckCircle2 className="h-6 w-6 text-ok/70" strokeWidth={1.25} />
          <p className="font-mono text-[10px] uppercase tracking-[0.3em]">All Clear</p>
        </div>
      ) : (
        <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto px-3 pb-4">
          {entries.map(({ item, category, urgency }, i) => {
            const critical = urgency.level === 'critical';
            return (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30, delay: i * 0.03 }}
                onClick={() => category && navigateToItem(category.space as SpaceKey, category.slug, item.id)}
                className="group flex w-full items-center gap-4 rounded-xl px-3 py-3 text-left transition-colors hover:bg-hover-surface"
              >
                <span
                  className={cn(
                    'h-7 w-0.5 shrink-0 rounded-full',
                    critical
                      ? 'bg-danger shadow-[0_0_8px_hsl(var(--gv-danger)/0.6)]'
                      : 'bg-warn shadow-[0_0_8px_hsl(var(--gv-warn)/0.5)]'
                  )}
                />
                <span className="icon-tile h-9 w-9 shrink-0">
                  <VaultIcon name={category?.icon ?? 'box'} className="h-4 w-4" strokeWidth={1.5} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium tracking-tight text-foreground">{item.name}</span>
                  <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                    {category?.name ?? 'Uncategorized'}
                  </span>
                </span>
                <span
                  className={cn(
                    'shrink-0 font-mono text-[10px] uppercase tracking-[0.1em] tabular-nums',
                    critical ? 'text-danger' : 'text-warn'
                  )}
                >
                  {urgency.metric}
                </span>
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
}

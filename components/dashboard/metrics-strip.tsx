'use client';

import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { deriveGlobalMetrics, formatDay, formatMoney } from '@/lib/vault';
import { useVault } from './vault-provider';

export function MetricsStrip() {
  const { items, isPending } = useVault();
  const metrics = useMemo(() => deriveGlobalMetrics(items), [items]);

  const cells = [
    { label: 'Total Asset Value', value: metrics.totalValue > 0 ? formatMoney(metrics.totalValue) : '—', sub: 'ACROSS ALL SPACES' },
    { label: 'Monthly Burn', value: metrics.monthlyBurn > 0 ? `€${metrics.monthlyBurn.toFixed(2)}` : '—', sub: 'SUBSCRIPTIONS' },
    { label: 'Tracked Entries', value: String(metrics.trackedCount), sub: 'ACTIVE IN VAULT' },
    {
      label: 'Next Deadline',
      value: metrics.nextDeadline ? formatDay(metrics.nextDeadline.date) : 'NONE',
      sub: metrics.nextDeadline ? metrics.nextDeadline.label.toUpperCase() : 'NOTHING SCHEDULED',
      warn: metrics.nextDeadline !== null,
    },
  ];

  return (
    <div className={cn('grid shrink-0 grid-cols-2 gap-2 transition-opacity duration-300 lg:grid-cols-4', isPending && 'opacity-70')}>
      {cells.map((cell) => (
        <div key={cell.label} className="panel px-5 py-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-muted">{cell.label}</p>
          <p
            className={cn(
              'mt-1.5 text-xl font-semibold tracking-tight tabular-nums',
              cell.warn ? 'text-warn' : 'text-foreground'
            )}
          >
            {cell.value}
          </p>
          <p className="mt-0.5 truncate font-mono text-[8px] uppercase tracking-[0.18em] text-muted">{cell.sub}</p>
        </div>
      ))}
    </div>
  );
}

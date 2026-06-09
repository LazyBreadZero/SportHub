'use client';

import { cn } from '@/lib/utils';
import { useVault } from './vault-provider';

export function VaultStats() {
  const { stats, isPending } = useVault();

  return (
    <div className="absolute bottom-12 left-12 z-40 pointer-events-none">
      <div
        className={cn(
          'glass-panel p-6 flex items-center gap-8 shadow-2xl backdrop-blur-3xl bg-background/50 border-white/10 rounded-[2rem] transition-opacity duration-300',
          isPending && 'opacity-70'
        )}
      >
        <div>
          <p className="text-[10px] uppercase font-bold tracking-widest text-muted mb-1">Total Vault Value</p>
          <p className="text-2xl font-mono text-foreground font-bold tabular-nums">
            {stats.totalValue > 0 ? `€${stats.totalValue.toLocaleString()}` : '—'}
          </p>
        </div>
        <div className="w-px h-10 bg-border/50" />
        <div>
          <p className="text-[10px] uppercase font-bold tracking-widest text-muted mb-1">Total Items</p>
          <p className="text-2xl font-mono text-foreground font-bold tabular-nums">{stats.totalItems}</p>
        </div>
        <div className="w-px h-10 bg-border/50" />
        <div>
          <p className="text-[10px] uppercase font-bold tracking-widest text-muted mb-1">Readiness</p>
          <p
            className={cn(
              'text-2xl font-mono font-bold tabular-nums',
              stats.globalReadiness < 80 ? 'text-amber-500' : 'text-emerald-500'
            )}
          >
            {stats.globalReadiness}%
          </p>
        </div>
      </div>
    </div>
  );
}

'use client';

import { motion, AnimatePresence } from 'motion/react';
import { useTheme } from 'next-themes';
import { Moon, Plus, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SPACES, type SpaceKey } from '@/lib/spaces';
import { useVault } from './vault-provider';
import { Dial } from './dial';
import { MetricsStrip } from './metrics-strip';
import { AttentionFeed } from './attention-feed';
import { CategoryPanel } from './category-panel';

export function VaultScene() {
  const { categories, selectedCategorySlug } = useVault();
  const selectedCategory = selectedCategorySlug
    ? categories.find((c) => c.slug === selectedCategorySlug) ?? null
    : null;

  return (
    <div className="mx-auto flex h-dvh w-full max-w-[1600px] flex-col gap-2.5 p-4 sm:p-5">
      <TopBar />
      <MetricsStrip />

      <div className="grid min-h-0 flex-1 grid-cols-12 gap-2.5">
        {/* The Dial — Tier 1 rotary navigation */}
        <section className="panel col-span-12 flex items-center justify-center p-6 lg:col-span-5">
          <Dial />
        </section>

        {/* Tier 2 — category contents, or the attention feed when nothing is selected */}
        <section className="panel col-span-12 min-h-0 overflow-hidden lg:col-span-7">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={selectedCategory?.slug ?? 'attention'}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ type: 'spring', stiffness: 300, damping: 32 }}
              className="h-full min-h-0"
            >
              {selectedCategory ? <CategoryPanel category={selectedCategory} /> : <AttentionFeed />}
            </motion.div>
          </AnimatePresence>
        </section>
      </div>

      <p className="shrink-0 pb-0.5 text-center font-mono text-[8px] uppercase tracking-[0.3em] text-muted">
        Space — Quick-Log · ← → — Rotate Dial · Click Node — Open
      </p>
    </div>
  );
}

function TopBar() {
  const { activeSpace, setActiveSpace, setSelectedCategorySlug, setExpandedItemId, setForgeOpen } = useVault();
  const { theme, setTheme } = useTheme();

  const switchSpace = (space: SpaceKey) => {
    setActiveSpace(space);
    setSelectedCategorySlug(null);
    setExpandedItemId(null);
  };

  return (
    <header className="flex shrink-0 items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <span className="icon-tile h-9 w-9 font-mono text-[11px] font-semibold tracking-tight text-foreground">GV</span>
        <div className="leading-tight">
          <p className="text-[12px] font-semibold tracking-[0.22em] text-foreground">GEARVAULT</p>
          <p className="font-mono text-[8px] uppercase tracking-[0.3em] text-muted">Life Vault</p>
        </div>
      </div>

      {/* Tier 1 — The Spaces */}
      <nav className="panel-raised flex items-center gap-0.5 rounded-full p-1">
        {SPACES.map((space) => {
          const active = activeSpace === space.key;
          return (
            <button
              key={space.key}
              type="button"
              onClick={() => switchSpace(space.key)}
              className={cn(
                'relative rounded-full px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors sm:px-5',
                active ? 'text-foreground' : 'text-muted hover:text-secondary'
              )}
            >
              {active && (
                <motion.span
                  layoutId="space-pill"
                  className="absolute inset-0 rounded-full bg-hover-surface shadow-[0_0_0_1px_hsl(var(--gv-edge)/0.08)]"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
              <span className="relative hidden sm:inline">{space.label}</span>
              <span className="relative sm:hidden">{space.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
          aria-label="Toggle theme"
          className="icon-tile h-9 w-9 transition-colors hover:bg-hover-surface hover:text-foreground"
        >
          <Sun className="hidden h-4 w-4 dark:block" strokeWidth={1.5} />
          <Moon className="h-4 w-4 dark:hidden" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={() => setForgeOpen(true)}
          className="flex h-9 items-center gap-2 rounded-full bg-foreground pl-3 pr-4 font-mono text-[10px] uppercase tracking-[0.18em] text-background transition-opacity hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2} /> Log
        </button>
      </div>
    </header>
  );
}

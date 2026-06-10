'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { VaultIcon } from '@/lib/icons';
import { SPACES, spaceDef, type SpaceKey } from '@/lib/spaces';
import { forgeSchema, slugifyCategory, type ForgeInput } from '@/lib/vault';
import { useVault } from './vault-provider';

type FieldErrors = Partial<Record<string, string>>;

const inputClass =
  'w-full rounded-xl bg-background/70 px-3.5 py-2.5 text-[13px] tracking-tight text-foreground shadow-[0_0_0_1px_hsl(var(--gv-edge)/0.12)] outline-none transition-shadow placeholder:text-muted focus:shadow-[0_0_0_1.5px_hsl(var(--gv-accent)/0.7)]';

function ForgeField({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.22em] text-muted">{label}</span>
      {children}
      {error && <span className="mt-1.5 block font-mono text-[9px] tracking-wide text-danger">{error}</span>}
    </label>
  );
}

export function ForgeModal() {
  const { forgeOpen, setForgeOpen } = useVault();

  const openRef = useRef(forgeOpen);
  useEffect(() => {
    openRef.current = forgeOpen;
  }, [forgeOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key === 'Escape' && openRef.current) {
        setForgeOpen(false);
        return;
      }
      if (e.code === 'Space' && !openRef.current) {
        const active = document.activeElement;
        const tag = active?.tagName.toLowerCase();
        if (tag !== 'input' && tag !== 'textarea' && tag !== 'select' && !(active instanceof HTMLElement && active.isContentEditable)) {
          e.preventDefault();
          setForgeOpen(true);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setForgeOpen]);

  return (
    <AnimatePresence>
      {forgeOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setForgeOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xl"
        >
          {/* Form state lives inside the mounted panel, so every open starts fresh */}
          <ForgePanel onClose={() => setForgeOpen(false)} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ForgePanel({ onClose }: { onClose: () => void }) {
  const { categories, activeSpace, forgeItem } = useVault();
  const [space, setSpace] = useState<SpaceKey>(activeSpace);
  const [categoryName, setCategoryName] = useState('');
  const [icon, setIcon] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});

  const spaceCategories = useMemo(() => categories.filter((c) => c.space === space), [categories, space]);
  const matching = useMemo(() => {
    const q = categoryName.trim().toLowerCase();
    return q ? spaceCategories.filter((c) => c.name.toLowerCase().includes(q)) : spaceCategories;
  }, [spaceCategories, categoryName]);

  const isNewCategory =
    categoryName.trim().length > 0 &&
    !spaceCategories.some((c) => c.slug === slugifyCategory(space, categoryName));

  const def = spaceDef(space);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = (k: string) => ((f.get(k) as string | null) ?? '').trim();

    const parsed = forgeSchema.safeParse({
      space,
      name: text('name'),
      categoryName: categoryName.trim(),
      categoryIcon: isNewCategory ? (icon ?? def.defaultIcon) : undefined,
      wishlist: f.get('wishlist') === 'on',
      brand: text('brand') || undefined,
      value: text('value') || undefined,
      expiresAt: text('expiresAt'),
      location: text('location') || undefined,
      price: text('price') || undefined,
      billingCycle: (text('billingCycle') || undefined) as ForgeInput['billingCycle'],
      nextBillingAt: text('nextBillingAt'),
    });

    if (!parsed.success) {
      const fieldErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'name');
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    /* Ghost node materializes on the dial immediately; the modal closes
       without waiting for the SQLite round-trip. Failures toast + revert. */
    forgeItem(parsed.data);
    onClose();
  };

  return (
    <motion.div
      initial={{ scale: 0.92, y: 14, opacity: 0 }}
      animate={{ scale: 1, y: 0, opacity: 1 }}
      exit={{ scale: 0.95, y: 8, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      onClick={(e) => e.stopPropagation()}
      role="dialog"
      aria-modal="true"
      aria-label="Quick-Log"
      className="w-full max-w-xl rounded-3xl border border-white/5 bg-neutral-900/40 p-7 shadow-[0_32px_80px_-24px_rgb(0_0_0/0.9)] backdrop-blur-xl light:border-black/5 light:bg-white/60"
    >
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-foreground">Quick-Log</h2>
          <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.25em] text-muted">New vault entry</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="icon-tile h-8 w-8 transition-colors hover:bg-hover-surface hover:text-foreground"
        >
          <X className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Space selector */}
        <div className="grid grid-cols-3 gap-1.5">
          {SPACES.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => {
                setSpace(s.key);
                setCategoryName('');
                setIcon(null);
              }}
              className={cn(
                'rounded-xl px-2 py-2 font-mono text-[9px] uppercase tracking-[0.16em] transition-all',
                space === s.key
                  ? 'bg-foreground text-background'
                  : 'bg-background/50 text-muted shadow-[0_0_0_1px_hsl(var(--gv-edge)/0.1)] hover:text-secondary'
              )}
            >
              {s.shortLabel}
            </button>
          ))}
        </div>

        <ForgeField label="Name" error={errors.name}>
          <input
            name="name"
            autoFocus
            required
            placeholder={space === 'gear' ? 'e.g. Bianchi Gravel Bike' : space === 'documents' ? 'e.g. Passport' : 'e.g. iCloud+ 2TB'}
            className={inputClass}
          />
        </ForgeField>

        <ForgeField label="Category" error={errors.categoryName}>
          <input
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            placeholder="Pick one below or type a new one"
            className={inputClass}
          />
          <span className="mt-2 flex flex-wrap items-center gap-1.5">
            {matching.slice(0, 6).map((c) => {
              const selected = slugifyCategory(space, categoryName) === c.slug;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategoryName(c.name)}
                  className={cn(
                    'flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.1em] transition-all',
                    selected
                      ? 'bg-foreground text-background'
                      : 'bg-background/50 text-secondary shadow-[0_0_0_1px_hsl(var(--gv-edge)/0.1)] hover:text-foreground'
                  )}
                >
                  <VaultIcon name={c.icon} className="h-3 w-3" strokeWidth={1.5} /> {c.name}
                </button>
              );
            })}
            {isNewCategory && (
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-accent">+ New category</span>
            )}
          </span>
          {isNewCategory && (
            <span className="mt-2.5 flex items-center gap-1.5">
              <span className="mr-1 font-mono text-[8px] uppercase tracking-[0.2em] text-muted">Icon</span>
              {def.iconChoices.slice(0, 8).map((key) => {
                const active = (icon ?? def.defaultIcon) === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setIcon(key)}
                    aria-label={`Icon ${key}`}
                    className={cn('icon-tile h-7 w-7 transition-all', active && 'bg-foreground !text-background !shadow-none')}
                  >
                    <VaultIcon name={key} className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                );
              })}
            </span>
          )}
        </ForgeField>

        {/* Kind-specific quick facts */}
        {space === 'gear' && (
          <div className="grid grid-cols-2 gap-3">
            <ForgeField label="Brand" error={errors.brand}>
              <input name="brand" placeholder="Optional" className={inputClass} />
            </ForgeField>
            <ForgeField label="Value €" error={errors.value}>
              <input name="value" type="number" min="0" step="0.01" placeholder="Optional" className={inputClass} />
            </ForgeField>
          </div>
        )}
        {space === 'documents' && (
          <div className="grid grid-cols-2 gap-3">
            <ForgeField label="Expires" error={errors.expiresAt}>
              <input name="expiresAt" type="date" className={inputClass} />
            </ForgeField>
            <ForgeField label="Located at" error={errors.location}>
              <input name="location" placeholder="e.g. Home safe — top shelf" className={inputClass} />
            </ForgeField>
          </div>
        )}
        {space === 'subscriptions' && (
          <div className="grid grid-cols-3 gap-3">
            <ForgeField label="Price €" error={errors.price}>
              <input name="price" type="number" min="0" step="0.01" placeholder="0.00" className={inputClass} />
            </ForgeField>
            <ForgeField label="Cycle" error={errors.billingCycle}>
              <select name="billingCycle" defaultValue="monthly" className={inputClass}>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
              </select>
            </ForgeField>
            <ForgeField label="Next charge" error={errors.nextBillingAt}>
              <input name="nextBillingAt" type="date" className={inputClass} />
            </ForgeField>
          </div>
        )}

        <div className="flex items-center justify-between pt-1">
          <label className="flex cursor-pointer items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted transition-colors hover:text-secondary">
            <input name="wishlist" type="checkbox" className="h-3.5 w-3.5 accent-[hsl(var(--gv-accent))]" />
            Wishlist / planned
          </label>
          <button
            type="submit"
            className="rounded-xl bg-foreground px-6 py-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-background transition-opacity hover:opacity-90"
          >
            Log Entry
          </button>
        </div>
      </form>
    </motion.div>
  );
}

'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { ChevronDown, Flag, Pencil, Trash2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { VaultIcon } from '@/lib/icons';
import { deleteItem, updateItem } from '@/app/actions';
import { formatDay, formatMoney, urgencyOf, type UpdateInput, type VaultCategory, type VaultItem } from '@/lib/vault';
import { useVault } from './vault-provider';

export function CategoryPanel({ category }: { category: VaultCategory }) {
  const { items, setSelectedCategorySlug, expandedItemId, setExpandedItemId } = useVault();
  const list = useMemo(() => items.filter((i) => i.categoryId === category.id), [items, category.id]);
  const attention = list.filter((i) => i.status === 'Active' && urgencyOf(i).level !== 'ok').length;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center gap-4 px-6 pb-4 pt-6">
        <span className="icon-tile h-10 w-10">
          <VaultIcon name={category.icon} className="h-[18px] w-[18px]" strokeWidth={1.5} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-semibold tracking-tight text-foreground">{category.name}</h2>
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
            {list.length} {list.length === 1 ? 'Entry' : 'Entries'}
            {attention > 0 && <span className="text-warn"> · {attention} need attention</span>}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSelectedCategorySlug(null)}
          aria-label="Back to attention feed"
          className="icon-tile h-8 w-8 transition-colors hover:bg-hover-surface hover:text-foreground"
        >
          <X className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>

      <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto px-3 pb-4">
        {list.map((item, i) => (
          <ItemRow
            key={item.id}
            item={item}
            index={i}
            expanded={expandedItemId === item.id}
            onToggle={() => setExpandedItemId(expandedItemId === item.id ? null : item.id)}
          />
        ))}
        {list.length === 0 && (
          <p className="px-3 py-10 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-muted">
            Nothing logged yet
          </p>
        )}
      </div>
    </div>
  );
}

function ItemRow({ item, index, expanded, onToggle }: { item: VaultItem; index: number; expanded: boolean; onToggle: () => void }) {
  const urgency = urgencyOf(item);
  const wishlist = item.status === 'Wishlist';

  const sub =
    item.kind === 'gear'
      ? [item.gear?.brand, item.gear?.condition].filter(Boolean).join(' · ')
      : item.kind === 'document'
        ? [item.document?.issuer, item.document?.location].filter(Boolean).join(' · ')
        : [item.subscription?.provider, item.subscription?.billingCycle].filter(Boolean).join(' · ');

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30, delay: index * 0.025 }}
      className={cn('overflow-hidden rounded-xl transition-colors', expanded && 'panel-raised', item.pending && 'animate-pulse opacity-60')}
    >
      <button
        type="button"
        onClick={onToggle}
        className={cn('flex w-full items-center gap-4 px-3 py-3 text-left transition-colors', !expanded && 'rounded-xl hover:bg-hover-surface')}
      >
        <span
          className={cn(
            'h-1.5 w-1.5 shrink-0 rounded-full',
            wishlist
              ? 'bg-transparent shadow-[0_0_0_1px_hsl(var(--gv-edge)/0.35)]'
              : urgency.level === 'critical'
                ? 'bg-danger shadow-[0_0_6px_hsl(var(--gv-danger)/0.7)]'
                : urgency.level === 'warning'
                  ? 'bg-warn shadow-[0_0_6px_hsl(var(--gv-warn)/0.6)]'
                  : 'bg-ok/80'
          )}
        />
        <span className="min-w-0 flex-1">
          <span className={cn('block truncate text-sm font-medium tracking-tight', wishlist ? 'text-secondary' : 'text-foreground')}>
            {item.name}
          </span>
          {sub && <span className="block truncate font-mono text-[9px] uppercase tracking-[0.14em] text-muted">{sub}</span>}
        </span>
        {item.flagged && <Flag className="h-3 w-3 shrink-0 text-warn" strokeWidth={1.75} />}
        <span
          className={cn(
            'shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] tabular-nums',
            urgency.level === 'critical' ? 'text-danger' : urgency.level === 'warning' ? 'text-warn' : 'text-muted'
          )}
        >
          {item.pending ? 'SYNCING…' : urgency.metric}
        </span>
        <ChevronDown className={cn('h-3.5 w-3.5 shrink-0 text-muted transition-transform duration-200', expanded && 'rotate-180')} strokeWidth={1.5} />
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 34 }}
          >
            <ItemDetail item={item} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function Fact({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null;
  return (
    <div className="min-w-0">
      <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-muted">{label}</p>
      <p className="mt-0.5 truncate text-[13px] tracking-tight text-foreground">{value}</p>
    </div>
  );
}

function ItemDetail({ item }: { item: VaultItem }) {
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleDelete = async () => {
    if (!confirmingDelete) {
      setConfirmingDelete(true);
      setTimeout(() => setConfirmingDelete(false), 3000);
      return;
    }
    setBusy(true);
    const result = await deleteItem(item.id);
    setBusy(false);
    if (!result.ok) toast.error('Remove failed', { description: result.error });
  };

  const handleFlag = async () => {
    const result = await updateItem(item.id, { flagged: !item.flagged });
    if (!result.ok) toast.error('Update failed', { description: result.error });
  };

  if (editing) return <ItemEditor item={item} onClose={() => setEditing(false)} />;

  return (
    <div className="px-4 pb-4 pt-1">
      <div className="grid grid-cols-2 gap-x-6 gap-y-3 rounded-lg bg-background/40 p-4 sm:grid-cols-3">
        <Fact label="Acquired" value={item.acquiredAt ? formatDay(new Date(item.acquiredAt)) : null} />
        <Fact label="Value" value={item.value != null ? formatMoney(item.value) : null} />
        {item.kind === 'gear' && (
          <>
            <Fact label="Brand" value={item.gear?.brand} />
            <Fact label="Condition" value={item.gear?.condition} />
            <Fact label="Service due" value={item.gear?.serviceDueAt ? formatDay(new Date(item.gear.serviceDueAt)) : null} />
            <Fact label="Stored at" value={item.gear?.storageLocation} />
          </>
        )}
        {item.kind === 'document' && (
          <>
            <Fact label="Issuer" value={item.document?.issuer} />
            <Fact label="Number" value={item.document?.documentNumber} />
            <Fact label="Expires" value={item.document?.expiresAt ? formatDay(new Date(item.document.expiresAt)) : 'No expiry'} />
            <Fact label="Located at" value={item.document?.location} />
          </>
        )}
        {item.kind === 'subscription' && (
          <>
            <Fact label="Provider" value={item.subscription?.provider} />
            <Fact label="Price" value={item.subscription?.price != null ? `€${item.subscription.price}` : null} />
            <Fact label="Cycle" value={item.subscription?.billingCycle} />
            <Fact label="Next charge" value={item.subscription?.nextBillingAt ? formatDay(new Date(item.subscription.nextBillingAt)) : null} />
            <Fact label="Auto-renews" value={item.subscription?.autoRenews === false ? 'No' : 'Yes'} />
          </>
        )}
        {item.notes && (
          <div className="col-span-2 sm:col-span-3">
            <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-muted">Notes</p>
            <p className="mt-0.5 text-[13px] tracking-tight text-secondary">{item.notes}</p>
          </div>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-secondary transition-colors hover:bg-hover-surface hover:text-foreground"
          >
            <Pencil className="h-3 w-3" strokeWidth={1.5} /> Edit
          </button>
          <button
            type="button"
            onClick={handleFlag}
            className={cn(
              'flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] transition-colors hover:bg-hover-surface',
              item.flagged ? 'text-warn' : 'text-secondary hover:text-foreground'
            )}
          >
            <Flag className="h-3 w-3" strokeWidth={1.5} /> {item.flagged ? 'Unflag' : 'Flag'}
          </button>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={handleDelete}
          className={cn(
            'flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] transition-colors',
            confirmingDelete ? 'bg-danger text-white' : 'text-danger/80 hover:bg-danger/10 hover:text-danger'
          )}
        >
          <Trash2 className="h-3 w-3" strokeWidth={1.5} /> {confirmingDelete ? 'Confirm?' : 'Remove'}
        </button>
      </div>
    </div>
  );
}

const fieldClass =
  'w-full rounded-lg bg-background px-3 py-2 text-[13px] tracking-tight text-foreground shadow-[0_0_0_1px_hsl(var(--gv-edge)/0.1)] outline-none transition-shadow focus:shadow-[0_0_0_1.5px_hsl(var(--gv-accent)/0.7)]';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1 block font-mono text-[8px] uppercase tracking-[0.2em] text-muted">{label}</span>
      {children}
    </label>
  );
}

function ItemEditor({ item, onClose }: { item: VaultItem; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const toIso = (d: Date | null | undefined) => (d ? format(new Date(d), 'yyyy-MM-dd') : '');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = (k: string) => (f.get(k) as string | null) ?? undefined;

    const patch: UpdateInput = {
      status: text('status') as UpdateInput['status'],
      notes: text('notes'),
      value: text('value') as unknown as number | undefined,
      ...(item.kind === 'gear' && {
        gear: {
          brand: text('brand'),
          condition: text('condition') as NonNullable<UpdateInput['gear']>['condition'],
          storageLocation: text('storageLocation'),
          serviceDueAt: text('serviceDueAt'),
        },
      }),
      ...(item.kind === 'document' && {
        document: {
          issuer: text('issuer'),
          documentNumber: text('documentNumber'),
          expiresAt: text('expiresAt'),
          location: text('location'),
        },
      }),
      ...(item.kind === 'subscription' && {
        subscription: {
          provider: text('provider'),
          price: text('price') as unknown as number | undefined,
          billingCycle: text('billingCycle') as NonNullable<UpdateInput['subscription']>['billingCycle'],
          nextBillingAt: text('nextBillingAt'),
          autoRenews: f.get('autoRenews') === 'on',
        },
      }),
    };

    setBusy(true);
    const result = await updateItem(item.id, patch);
    setBusy(false);
    if (!result.ok) {
      toast.error('Update failed', { description: result.error });
      return;
    }
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 px-4 pb-4 pt-1">
      <div className="grid grid-cols-2 gap-3 rounded-lg bg-background/40 p-4 sm:grid-cols-3">
        <Field label="Status">
          <select name="status" defaultValue={item.status} className={fieldClass}>
            <option value="Active">Active</option>
            <option value="Wishlist">Wishlist</option>
            <option value="Archived">Archived</option>
          </select>
        </Field>
        <Field label="Value €">
          <input name="value" type="number" min="0" step="0.01" defaultValue={item.value ?? ''} className={fieldClass} />
        </Field>

        {item.kind === 'gear' && (
          <>
            <Field label="Brand">
              <input name="brand" defaultValue={item.gear?.brand ?? ''} className={fieldClass} />
            </Field>
            <Field label="Condition">
              <select name="condition" defaultValue={item.gear?.condition ?? 'Good'} className={fieldClass}>
                {['New', 'Excellent', 'Good', 'Worn', 'Needs repair'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Service due">
              <input name="serviceDueAt" type="date" defaultValue={toIso(item.gear?.serviceDueAt)} className={fieldClass} />
            </Field>
            <Field label="Stored at">
              <input name="storageLocation" defaultValue={item.gear?.storageLocation ?? ''} className={fieldClass} />
            </Field>
          </>
        )}

        {item.kind === 'document' && (
          <>
            <Field label="Issuer">
              <input name="issuer" defaultValue={item.document?.issuer ?? ''} className={fieldClass} />
            </Field>
            <Field label="Number">
              <input name="documentNumber" defaultValue={item.document?.documentNumber ?? ''} className={fieldClass} />
            </Field>
            <Field label="Expires">
              <input name="expiresAt" type="date" defaultValue={toIso(item.document?.expiresAt)} className={fieldClass} />
            </Field>
            <Field label="Located at">
              <input name="location" defaultValue={item.document?.location ?? ''} className={fieldClass} />
            </Field>
          </>
        )}

        {item.kind === 'subscription' && (
          <>
            <Field label="Provider">
              <input name="provider" defaultValue={item.subscription?.provider ?? ''} className={fieldClass} />
            </Field>
            <Field label="Price €">
              <input name="price" type="number" min="0" step="0.01" defaultValue={item.subscription?.price ?? ''} className={fieldClass} />
            </Field>
            <Field label="Cycle">
              <select name="billingCycle" defaultValue={item.subscription?.billingCycle ?? 'monthly'} className={fieldClass}>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
              </select>
            </Field>
            <Field label="Next charge">
              <input name="nextBillingAt" type="date" defaultValue={toIso(item.subscription?.nextBillingAt)} className={fieldClass} />
            </Field>
            <Field label="Auto-renews">
              <input
                name="autoRenews"
                type="checkbox"
                defaultChecked={item.subscription?.autoRenews !== false}
                className="mt-2 h-4 w-4 accent-[hsl(var(--gv-accent))]"
              />
            </Field>
          </>
        )}

        <div className="col-span-2 sm:col-span-3">
          <Field label="Notes">
            <input name="notes" defaultValue={item.notes ?? ''} className={fieldClass} placeholder="Anything worth remembering…" />
          </Field>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-secondary transition-colors hover:bg-hover-surface hover:text-foreground"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-foreground px-4 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-background transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {busy ? 'Saving…' : 'Save'}
        </button>
      </div>
    </form>
  );
}

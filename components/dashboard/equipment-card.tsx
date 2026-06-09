'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Edit2, Save, X, Trash2 } from 'lucide-react';
import { updateEquipment, deleteEquipment } from '@/app/actions';
import type { VaultItem } from '@/lib/vault';

export function EquipmentCard({ item, delay }: { item: VaultItem, delay: number }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  return (
    <motion.div
      initial={{ x: 50, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.6, delay, type: 'spring' }}
      className={cn(
        "glass-motion p-6 border-border hover:border-foreground/30 transition-all duration-300 group relative overflow-hidden",
        item.pending && "opacity-60 pointer-events-none animate-pulse"
      )}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-foreground/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

      {!isEditing ? (
        <>
          <div className="flex justify-between items-start mb-6 relative z-10">
            <div>
              <h4 className="font-bold text-2xl mb-1 text-foreground group-hover:text-accent transition-colors flex items-center gap-2">
                {item.name}
                <button
                  onClick={() => setIsEditing(true)}
                  aria-label={`Edit ${item.name}`}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:bg-foreground/10 rounded transition-all text-muted"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </h4>
              <p className="text-sm text-muted font-mono uppercase tracking-wider">
                {item.brand || 'Unknown Brand'} {item.model ? `• ${item.model}` : ''}
              </p>
            </div>
            <div className={cn(
              "px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm",
              item.status === 'Ready' ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" :
              item.status === 'Needs service' ? "bg-amber-500/10 text-amber-500 border border-amber-500/20" :
              "bg-foreground/5 text-foreground/60 border border-foreground/10"
            )}>
              {item.pending ? 'Syncing…' : item.status}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6 relative z-10">
            <div className="bg-background/50 rounded-xl p-3 border border-border/50">
              <p className="text-muted text-[10px] uppercase font-bold tracking-widest mb-1">Acquired</p>
              <p className="font-medium text-foreground text-sm">
                {item.purchaseDate ? new Date(item.purchaseDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short' }) : 'Unknown'}
              </p>
            </div>
            <div className="bg-background/50 rounded-xl p-3 border border-border/50">
              <p className="text-muted text-[10px] uppercase font-bold tracking-widest mb-1">Condition</p>
              <p className="font-medium text-foreground text-sm">{item.condition || 'Standard'}</p>
            </div>
            <div className="bg-background/50 rounded-xl p-3 border border-border/50">
              <p className="text-muted text-[10px] uppercase font-bold tracking-widest mb-1">Category</p>
              <p className="font-medium text-foreground text-sm">{item.category}</p>
            </div>
          </div>

          {item.notes && (
            <div className="mt-4 pt-4 border-t border-border/50 relative z-10">
              <p className="text-sm text-secondary italic">&ldquo;{item.notes}&rdquo;</p>
            </div>
          )}
        </>
      ) : (
        <form action={async (formData) => {
          const result = await updateEquipment(item.id, formData);
          if (!result.ok) {
            toast.error('Update failed', { description: result.error });
            return;
          }
          setIsEditing(false);
        }} className="relative z-10 space-y-4">
          <div className="flex justify-between items-center mb-2">
            <h4 className="font-bold text-xl text-foreground">Editing: {item.name}</h4>
            <button type="button" onClick={() => setIsEditing(false)} aria-label="Cancel editing" className="p-2 hover:bg-foreground/10 rounded-full">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest opacity-50 mb-1">Status</label>
              <select name="status" defaultValue={item.status} className="w-full px-3 py-2 rounded-lg bg-background border border-border focus:ring-1 focus:ring-accent outline-none text-sm">
                <option value="Ready">Ready</option>
                <option value="Needs service">Needs Service</option>
                <option value="Retired">Retired</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest opacity-50 mb-1">Condition</label>
              <select name="condition" defaultValue={item.condition} className="w-full px-3 py-2 rounded-lg bg-background border border-border focus:ring-1 focus:ring-accent outline-none text-sm">
                <option value="New">New</option>
                <option value="Excellent">Excellent</option>
                <option value="Good">Good</option>
                <option value="Worn">Worn</option>
                <option value="Broken">Broken</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest opacity-50 mb-1">Notes</label>
            <input type="text" name="notes" defaultValue={item.notes || ''} className="w-full px-3 py-2 rounded-lg bg-background border border-border focus:ring-1 focus:ring-accent outline-none text-sm" placeholder="Any servicing needs or notes..." />
          </div>

          <div className="pt-2 flex justify-between items-center">
            <button
              type="button"
              onClick={async () => {
                if (isDeleting) {
                  const result = await deleteEquipment(item.id);
                  if (!result.ok) toast.error('Retire failed', { description: result.error });
                } else {
                  setIsDeleting(true);
                  setTimeout(() => setIsDeleting(false), 3000);
                }
              }}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-bold uppercase tracking-widest transition-colors",
                isDeleting ? "bg-red-500 text-white" : "text-red-500 hover:bg-red-500/10"
              )}
            >
              <Trash2 className="w-4 h-4" /> {isDeleting ? "Confirm?" : "Retire"}
            </button>
            <button type="submit" className="flex items-center gap-2 bg-foreground text-background px-4 py-2 rounded-lg text-sm font-bold uppercase tracking-widest hover:bg-foreground/90 transition-colors">
              <Save className="w-4 h-4" /> Save Update
            </button>
          </div>
        </form>
      )}
    </motion.div>
  );
}

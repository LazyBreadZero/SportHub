'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';
import { gearInputSchema } from '@/lib/vault';
import { useVault } from './vault-provider';

type FieldErrors = Partial<Record<string, string>>;

export function AddGearModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  // Mirror isOpen into a ref so the global hotkey listener binds once
  const isOpenRef = useRef(isOpen);
  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  const { logGear } = useVault();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;

      if (e.key === 'Escape' && isOpenRef.current) {
        setIsOpen(false);
        return;
      }

      // Open modal on Spacebar, ONLY if not currently typing in an input
      if (e.code === 'Space' && !isOpenRef.current) {
        const active = document.activeElement;
        const activeTag = active?.tagName.toLowerCase();
        if (
          activeTag !== 'input' &&
          activeTag !== 'textarea' &&
          activeTag !== 'select' &&
          !(active instanceof HTMLElement && active.isContentEditable)
        ) {
          e.preventDefault();
          setErrors({});
          setIsOpen(true);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const parsed = gearInputSchema.safeParse({
      name: formData.get('name'),
      sport: formData.get('sport'),
      brand: (formData.get('brand') as string) || undefined,
      condition: formData.get('condition'),
      status: formData.get('status'),
    });

    if (!parsed.success) {
      const fieldErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = String(issue.path[0] ?? 'name');
        if (!fieldErrors[field]) fieldErrors[field] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    /* The ghost node materializes in orbit immediately; the modal closes
       without waiting for the SQLite round-trip. Failures surface as a
       toast and the ghost dissolves. */
    logGear(parsed.data);
    setErrors({});
    setIsOpen(false);
  };

  const inputClass = cn(
    'w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-accent transition-all',
    isLight ? 'bg-black/5 border-black/10' : 'bg-black/50 border-white/10'
  );

  return (
    <>
      <button
        onClick={() => {
          setErrors({});
          setIsOpen(true);
        }}
        aria-label="Log new gear"
        className={cn(
          'fixed bottom-12 right-12 z-40 w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-transform hover:scale-110',
          isLight ? 'bg-black text-white' : 'bg-white text-black'
        )}
      >
        <Plus className="w-8 h-8" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xl"
          >
            <motion.div
              initial={{ y: 50, scale: 0.95 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 20, scale: 0.95 }}
              transition={{ type: 'spring', damping: 26, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Log new gear"
              className={cn(
                'w-full max-w-lg rounded-[2rem] p-8 shadow-2xl border',
                isLight ? 'bg-white border-black/10 text-black' : 'bg-surface border-white/10 text-white'
              )}
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-bold tracking-tighter">Log New Gear</h2>
                <button onClick={() => setIsOpen(false)} aria-label="Close" className="opacity-50 hover:opacity-100 transition-opacity">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest opacity-50 mb-2">Item Name</label>
                  <input
                    required
                    autoFocus
                    name="name"
                    type="text"
                    aria-invalid={!!errors.name}
                    className={cn(inputClass, errors.name && 'ring-2 ring-red-500/60')}
                    placeholder="e.g. Bianchi Sprint 105"
                  />
                  {errors.name && <p className="mt-2 text-xs text-red-400 font-mono">{errors.name}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest opacity-50 mb-2">Sport</label>
                    <input
                      required
                      name="sport"
                      type="text"
                      aria-invalid={!!errors.sport}
                      className={cn(inputClass, errors.sport && 'ring-2 ring-red-500/60')}
                      placeholder="e.g. Cycling"
                    />
                    {errors.sport && <p className="mt-2 text-xs text-red-400 font-mono">{errors.sport}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest opacity-50 mb-2">Brand</label>
                    <input name="brand" type="text" className={inputClass} placeholder="e.g. Bianchi" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest opacity-50 mb-2">Condition</label>
                    <select name="condition" className={cn(inputClass, 'appearance-none')}>
                      <option value="New">New</option>
                      <option value="Excellent">Excellent</option>
                      <option value="Good">Good</option>
                      <option value="Worn">Worn</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest opacity-50 mb-2">Status</label>
                    <select name="status" className={cn(inputClass, 'appearance-none')}>
                      <option value="Ready">Ready</option>
                      <option value="Needs service">Needs Service</option>
                      <option value="Retired">Retired</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className={cn(
                    'w-full py-4 rounded-xl font-bold tracking-widest uppercase transition-transform hover:scale-[1.02]',
                    isLight ? 'bg-black text-white' : 'bg-white text-black'
                  )}
                >
                  Log Item
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

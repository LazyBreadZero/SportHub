'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, X } from 'lucide-react';
import { addEquipment } from '@/app/actions';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';

export function AddGearModal() {
  const [isOpen, setIsOpen] = useState(false);
  const { theme } = useTheme();
  const isLight = theme === 'light';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Open modal on Spacebar, ONLY if not currently typing in an input
      if (e.code === 'Space' && !isOpen) {
        const activeTag = document.activeElement?.tagName.toLowerCase();
        if (activeTag !== 'input' && activeTag !== 'textarea' && activeTag !== 'select') {
          e.preventDefault();
          setIsOpen(true);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          "fixed bottom-12 right-12 z-40 w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-transform hover:scale-110",
          isLight ? "bg-black text-white" : "bg-white text-black"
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xl"
          >
            <motion.div
              initial={{ y: 50, scale: 0.95 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 20, scale: 0.95 }}
              className={cn(
                "w-full max-w-lg rounded-[2rem] p-8 shadow-2xl border",
                isLight ? "bg-white border-black/10 text-black" : "bg-surface border-white/10 text-white"
              )}
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-bold tracking-tighter">Log New Gear</h2>
                <button onClick={() => setIsOpen(false)} className="opacity-50 hover:opacity-100 transition-opacity">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form action={async (formData) => {
                await addEquipment(formData);
                setIsOpen(false);
              }} className="space-y-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest opacity-50 mb-2">Item Name</label>
                  <input required name="name" type="text" className={cn(
                    "w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-accent transition-all",
                    isLight ? "bg-black/5 border-black/10" : "bg-black/50 border-white/10"
                  )} placeholder="e.g. Bianchi Sprint 105" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest opacity-50 mb-2">Sport</label>
                    <input required name="sport" type="text" className={cn(
                      "w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-accent transition-all",
                      isLight ? "bg-black/5 border-black/10" : "bg-black/50 border-white/10"
                    )} placeholder="e.g. Cycling" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest opacity-50 mb-2">Brand</label>
                    <input name="brand" type="text" className={cn(
                      "w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-accent transition-all",
                      isLight ? "bg-black/5 border-black/10" : "bg-black/50 border-white/10"
                    )} placeholder="e.g. Bianchi" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest opacity-50 mb-2">Condition</label>
                    <select name="condition" className={cn(
                      "w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-accent transition-all appearance-none",
                      isLight ? "bg-black/5 border-black/10" : "bg-black/50 border-white/10"
                    )}>
                      <option value="New">New</option>
                      <option value="Excellent">Excellent</option>
                      <option value="Good">Good</option>
                      <option value="Worn">Worn</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest opacity-50 mb-2">Status</label>
                    <select name="status" className={cn(
                      "w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-accent transition-all appearance-none",
                      isLight ? "bg-black/5 border-black/10" : "bg-black/50 border-white/10"
                    )}>
                      <option value="Ready">Ready</option>
                      <option value="Needs service">Needs Service</option>
                      <option value="Retired">Retired</option>
                    </select>
                  </div>
                </div>

                <button type="submit" className={cn(
                  "w-full py-4 rounded-xl font-bold tracking-widest uppercase transition-transform hover:scale-[1.02]",
                  isLight ? "bg-black text-white" : "bg-white text-black"
                )}>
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

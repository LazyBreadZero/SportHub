import { Bell, Search, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Header({ className }: { className?: string }) {
  return (
    <header
      className={cn(
        'h-16 px-8 flex items-center justify-between border-b border-border-subtle bg-background/80 backdrop-blur-md sticky top-0 z-30',
        className
      )}
    >
      <div className="flex-1 max-w-xl">
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted group-focus-within:text-accent transition-colors" />
          <input
            type="text"
            placeholder="Search equipment, trips, or service records..."
            className="w-full bg-surface-hover/50 border border-border-subtle rounded-full py-2 pl-10 pr-4 text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-border-bright focus:bg-surface transition-all"
          />
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <button className="p-2 rounded-full text-secondary hover:text-foreground hover:bg-surface-hover transition-colors relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-accent-amber animate-pulse-glow" />
        </button>
        <button className="p-2 rounded-full text-secondary hover:text-foreground hover:bg-surface-hover transition-colors">
          <Settings className="w-5 h-5" />
        </button>
        <div className="w-8 h-8 rounded-full bg-surface-hover border border-border flex items-center justify-center text-sm font-medium text-foreground ml-2">
          JD
        </div>
      </div>
    </header>
  );
}

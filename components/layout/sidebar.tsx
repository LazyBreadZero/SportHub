import Link from 'next/link';
import { Home, Package, Activity, Wrench, Umbrella } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Sidebar({ className }: { className?: string }) {
  const links = [
    { name: 'Dashboard', href: '/', icon: Home },
    { name: 'Vault', href: '/vault', icon: Package },
    { name: 'Trips', href: '/trips', icon: Umbrella },
    { name: 'Service', href: '/service', icon: Wrench },
    { name: 'Activity', href: '/activity', icon: Activity },
  ];

  return (
    <aside
      className={cn(
        'w-[var(--gv-sidebar-width)] h-screen shrink-0 border-r border-border-subtle bg-surface/50 backdrop-blur-xl flex flex-col',
        className
      )}
    >
      <div className="h-16 flex items-center px-6 border-b border-border-subtle shrink-0">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-md bg-accent flex items-center justify-center shadow-[0_0_15px_rgba(0,163,255,0.3)] group-hover:shadow-[0_0_25px_rgba(0,163,255,0.5)] transition-shadow">
            <Package className="w-4 h-4 text-white" />
          </div>
          <span className="text-h3 text-foreground tracking-tight">GearVault</span>
        </Link>
      </div>
      
      <nav className="flex-1 px-4 py-6 space-y-1">
        {links.map((link) => (
          <Link
            key={link.name}
            href={link.href}
            className="flex items-center gap-3 px-3 py-2.5 rounded-md text-secondary hover:text-foreground hover:bg-surface-hover transition-colors"
          >
            <link.icon className="w-5 h-5 opacity-70" />
            <span className="text-body font-medium">{link.name}</span>
          </Link>
        ))}
      </nav>
      
      <div className="p-4 border-t border-border-subtle">
        <div className="glass-panel-sm p-4 text-center">
          <p className="text-micro text-muted mb-2">Vault Health</p>
          <div className="text-h2 text-emerald-400">92%</div>
          <p className="text-xs text-secondary mt-1">Ready for next trip</p>
        </div>
      </div>
    </aside>
  );
}

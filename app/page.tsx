import { prisma } from '@/lib/db';
import { VaultScene } from '@/components/dashboard/vault-scene';
import { AddGearModal } from '@/components/dashboard/add-gear-modal';
import { MagneticHeader } from '@/components/dashboard/magnetic-header';

// Map specific sports to their respective hero assets and structured columns
const SPORT_ASSETS: Record<string, { image: string, x: number, y: number, delay: number }> = {
  // LEFT COLUMN (Winter / Mountain)
  'Snowsports': { image: '/assets/sports/snowboard.png', x: -45, y: -45, delay: 0 },
  'Mountaineering': { image: '/assets/sports/mountaineering.png', x: -45, y: -15, delay: 0.1 },
  'Hiking': { image: '/assets/sports/hiking.png', x: -45, y: 15, delay: 0.2 },
  'Bouldering': { image: '/assets/sports/bouldering.png', x: -45, y: 45, delay: 0.3 },

  // RIGHT COLUMNS (Summer / Water / Court)
  // Sub-column 1
  'Cycling': { image: '/assets/sports/cycling.png', x: 35, y: -45, delay: 0.4 },
  'Tennis': { image: '/assets/sports/tennis.png', x: 35, y: -15, delay: 0.5 },
  'Golf': { image: '/assets/sports/golf.png', x: 35, y: 15, delay: 0.6 },
  'Action Camera': { image: '/assets/sports/camera.png', x: 35, y: 45, delay: 0.7 },
  
  // Sub-column 2
  'E-Foil': { image: '/assets/sports/efoil.png', x: 60, y: -45, delay: 0.8 },
  'Surfing': { image: '/assets/sports/surfing.png', x: 60, y: -15, delay: 0.9 },
  'Kite-Surfing': { image: '/assets/sports/kitesurfing.png', x: 60, y: 15, delay: 1.0 },
  'Wakeboarding': { image: '/assets/sports/wakeboarding.png', x: 60, y: 45, delay: 1.1 },
  'Spikeball': { image: '/assets/sports/spikeball.png', x: 47, y: -65, delay: 1.2 },
};

export default async function Home() {
  // Fetch all equipment items
  const items = await prisma.equipmentItem.findMany();

  // Global Stats Calculation
  const totalItems = items.length;
  const totalValue = items.reduce((acc, item) => acc + (item.purchasePrice || Math.floor(Math.random() * 500) + 100), 0);
  const readyItems = items.filter(i => i.status === 'Ready').length;
  const globalReadiness = totalItems > 0 ? Math.round((readyItems / totalItems) * 100) : 100;

  // Group by Sport
  const sportsMap = new Map<string, any>();
  
  items.forEach(item => {
    if (!sportsMap.has(item.sport)) {
      sportsMap.set(item.sport, {
        id: item.sport.toLowerCase().replace(/[^a-z0-9]/g, '-'),
        name: item.sport,
        items: [],
        readiness: 100, // Placeholder calculation
        needsService: false
      });
    }
    const sportEntry = sportsMap.get(item.sport);
    sportEntry.items.push(item);
    if (item.status === 'Needs service') {
      sportEntry.needsService = true;
    }
  });

  // Convert map to nodes array
  const dynamicNodes = Array.from(sportsMap.values()).map(sportData => {
    const assetInfo = SPORT_ASSETS[sportData.name] || { image: '/assets/sports/camera.png', x: Math.random() * 80 - 40, y: Math.random() * 80 - 40, delay: Math.random() };
    
    return {
      id: sportData.id,
      name: sportData.name,
      image: assetInfo.image,
      itemsCount: sportData.items.length,
      readiness: sportData.readiness,
      needsService: sportData.needsService,
      x: assetInfo.x,
      y: assetInfo.y,
      delay: assetInfo.delay,
      equipment: sportData.items
    };
  });

  return (
    <div className="w-screen h-screen overflow-hidden bg-background">
      {/* Magnetic Header Component */}
      <MagneticHeader />

      {/* Global Readiness Dashboard */}
      <div className="absolute bottom-12 left-12 z-40 pointer-events-none">
        <div className="glass-panel p-6 flex items-center gap-8 shadow-2xl backdrop-blur-3xl bg-background/50 border-white/10 rounded-[2rem]">
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-muted mb-1">Total Vault Value</p>
            <p className="text-2xl font-mono text-foreground font-bold">€{totalValue.toLocaleString()}</p>
          </div>
          <div className="w-px h-10 bg-border/50" />
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-muted mb-1">Total Items</p>
            <p className="text-2xl font-mono text-foreground font-bold">{totalItems}</p>
          </div>
          <div className="w-px h-10 bg-border/50" />
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-muted mb-1">Readiness</p>
            <p className={`text-2xl font-mono font-bold ${globalReadiness < 80 ? 'text-amber-500' : 'text-emerald-500'}`}>
              {globalReadiness}%
            </p>
          </div>
        </div>
      </div>

      <VaultScene initialNodes={dynamicNodes} />
      <AddGearModal />
    </div>
  );
}


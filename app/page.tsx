import { prisma } from '@/lib/db';
import { VaultProvider } from '@/components/dashboard/vault-provider';
import { VaultScene } from '@/components/dashboard/vault-scene';
import { VaultStats } from '@/components/dashboard/vault-stats';
import { AddGearModal } from '@/components/dashboard/add-gear-modal';
import { MagneticHeader } from '@/components/dashboard/magnetic-header';

export default async function Home() {
  // Stable order keeps node positions and entrance choreography deterministic
  const items = await prisma.equipmentItem.findMany({ orderBy: { createdAt: 'asc' } });

  return (
    <div className="w-screen h-screen overflow-hidden bg-background">
      <VaultProvider initialItems={items}>
        <MagneticHeader />
        <VaultStats />
        <VaultScene />
        <AddGearModal />
      </VaultProvider>
    </div>
  );
}

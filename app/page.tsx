import { prisma } from '@/lib/db';
import { VaultProvider } from '@/components/dashboard/vault-provider';
import { VaultScene } from '@/components/dashboard/vault-scene';
import { ForgeModal } from '@/components/dashboard/forge-modal';

/* Deadline countdowns (e.g. "RENEWS 6D") must be current on every visit,
   not frozen into a static prerender until the next mutation. */
export const dynamic = 'force-dynamic';

export default async function Home() {
  /* The hub aggregates three asset classes in one query pass; the
     metrics engines in lib/vault.ts run over this set on the server
     for first paint and again client-side for optimistic updates. */
  const [categories, items] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ space: 'asc' }, { sortOrder: 'asc' }, { name: 'asc' }],
    }),
    prisma.item.findMany({
      where: { status: { not: 'Archived' } },
      include: { gear: true, document: true, subscription: true },
      orderBy: { createdAt: 'asc' },
    }),
  ]);

  return (
    <VaultProvider initialItems={items} initialCategories={categories}>
      <VaultScene />
      <ForgeModal />
    </VaultProvider>
  );
}

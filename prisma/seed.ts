import 'dotenv/config';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'file:./prisma/dev.db';
import { PrismaClient } from '../generated/prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const slugify = (space: string, name: string) =>
  `${space}-${name}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

type ItemSeed = {
  name: string;
  status?: string;
  flagged?: boolean;
  notes?: string;
  value?: number;
  acquiredAt?: Date;
  gear?: { brand?: string; model?: string; condition?: string; serviceDueAt?: Date; storageLocation?: string };
  document?: { documentNumber?: string; issuer?: string; issuedAt?: Date; expiresAt?: Date; location?: string };
  subscription?: { provider?: string; price?: number; billingCycle?: string; nextBillingAt?: Date; autoRenews?: boolean };
};

type CategorySeed = {
  space: 'gear' | 'documents' | 'subscriptions';
  name: string;
  icon: string;
  items: ItemSeed[];
};

const CATEGORIES: CategorySeed[] = [
  // ── PHYSICAL GEAR ──────────────────────────────────────────────
  {
    space: 'gear', name: 'Snowsports', icon: 'snowflake',
    items: [
      { name: 'Jones Frontier Splitboard', value: 750, acquiredAt: new Date('2022-12-21'), gear: { brand: 'Jones Snowboards', model: 'Frontier', condition: 'Excellent', serviceDueAt: new Date('2026-11-15') } },
      { name: 'Season Nexus Snowboard', value: 600, acquiredAt: new Date('2023-12-15'), gear: { brand: 'Season', model: 'Nexus', condition: 'Excellent' } },
      { name: 'Ski Helmet', gear: { condition: 'Good' } },
      { name: 'Ski Goggles', gear: { condition: 'Good' } },
      { name: 'Black Trousers', notes: 'Zips together with jacket', gear: { condition: 'Good' } },
      { name: 'Black Jacket', notes: 'Zips together with trousers', gear: { condition: 'Good' } },
      { name: 'Terrex Ski Backpack', gear: { brand: 'Adidas', condition: 'Good' } },
      { name: 'Snow Shovel', gear: { condition: 'Good', storageLocation: 'Cellar — avalanche kit' } },
      { name: 'Avalanche Probe', gear: { condition: 'Good', storageLocation: 'Cellar — avalanche kit' } },
    ],
  },
  {
    space: 'gear', name: 'Cycling', icon: 'bike',
    items: [
      { name: 'Bianchi Gravel Bike', value: 2400, acquiredAt: new Date('2021-06-15'), gear: { brand: 'Bianchi', condition: 'Good', serviceDueAt: new Date('2026-07-04') } },
      { name: 'Biking Shorts', gear: { condition: 'Good' } },
    ],
  },
  {
    space: 'gear', name: 'Water Sports', icon: 'waves',
    items: [
      { name: 'SiFly Rider E-Foil', value: 7900, acquiredAt: new Date('2024-05-01'), gear: { brand: 'SiFly', condition: 'New' } },
      { name: 'Flashbomb Pro 4/3 Wetsuit', value: 450, gear: { brand: 'Rip Curl', condition: 'Excellent' } },
      { name: 'Kite-Surfing Gear', status: 'Wishlist', notes: 'Someday I want this gear of my own' },
      { name: 'Wakeboarding Gear', status: 'Wishlist', notes: 'Someday I want this gear of my own' },
    ],
  },
  {
    space: 'gear', name: 'Alpine & Climbing', icon: 'mountain',
    items: [
      { name: 'Hiking Boots', acquiredAt: new Date('2016-01-01'), flagged: true, notes: 'Sole is coming loose — resole or replace', gear: { condition: 'Worn', serviceDueAt: new Date('2026-05-20') } },
      { name: 'Chalk Bag and Chalk', gear: { condition: 'Good' } },
      { name: 'Bouldering Shoes', status: 'Wishlist', notes: 'Need to buy' },
      { name: 'Mountaineering Helmet', status: 'Wishlist' },
      { name: 'Mountaineering Harness', status: 'Wishlist' },
    ],
  },
  {
    space: 'gear', name: 'Golf', icon: 'flag',
    items: [
      { name: 'Ping Iron Set', value: 900, gear: { brand: 'Ping', condition: 'Good' } },
      { name: 'Callaway Driver', value: 380, acquiredAt: new Date('2014-06-01'), notes: 'Over 10 years old', gear: { brand: 'Callaway', condition: 'Worn' } },
    ],
  },
  {
    space: 'gear', name: 'Court & Field', icon: 'circle-dot',
    items: [
      { name: 'Spikeball Pro Set', gear: { brand: 'Spikeball', condition: 'Good' } },
      { name: 'Tennis Racket', status: 'Wishlist', notes: 'Need to buy new rackets and shoes' },
    ],
  },
  {
    space: 'gear', name: 'Electronics', icon: 'camera',
    items: [
      { name: 'Insta360 X3', value: 430, notes: 'No selfie stick yet — need to buy', gear: { brand: 'Insta360', condition: 'Excellent' } },
    ],
  },

  // ── IDENTITY & DOCUMENTS ───────────────────────────────────────
  {
    space: 'documents', name: 'Identity', icon: 'id-card',
    items: [
      { name: 'Passport', document: { issuer: 'Federal Republic of Germany', issuedAt: new Date('2016-09-01'), expiresAt: new Date('2026-08-30'), location: 'Home safe — top shelf' } },
      { name: 'National ID Card', document: { issuer: 'Stadt München', expiresAt: new Date('2030-02-11'), location: 'Wallet' } },
      { name: "Driver's License", document: { issuer: 'Landratsamt München', expiresAt: new Date('2033-04-18'), location: 'Wallet' } },
    ],
  },
  {
    space: 'documents', name: 'Certificates', icon: 'scroll-text',
    items: [
      { name: 'Birth Certificate', document: { issuer: 'Standesamt München', issuedAt: new Date('1994-03-12'), location: 'Family safe — Munich, folder A' } },
      { name: 'University Diploma', document: { issuer: 'TU München', issuedAt: new Date('2018-10-26'), location: 'Office shelf — document folder' } },
    ],
  },
  {
    space: 'documents', name: 'Insurance', icon: 'shield-check',
    items: [
      { name: 'Health Insurance Card', document: { issuer: 'TK', expiresAt: new Date('2028-12-31'), location: 'Wallet' } },
      { name: 'Household Insurance Policy', document: { issuer: 'Allianz', location: 'Digital — email archive + home safe copy' } },
    ],
  },

  // ── SUBSCRIPTIONS & VAULTS ─────────────────────────────────────
  {
    space: 'subscriptions', name: 'Fitness', icon: 'heart-pulse',
    items: [
      { name: 'Urban Sports Club L', subscription: { provider: 'Urban Sports Club', price: 59, billingCycle: 'monthly', nextBillingAt: new Date('2026-07-01') } },
    ],
  },
  {
    space: 'subscriptions', name: 'Digital Services', icon: 'cloud',
    items: [
      { name: 'iCloud+ 2TB', subscription: { provider: 'Apple', price: 9.99, billingCycle: 'monthly', nextBillingAt: new Date('2026-06-15') } },
      { name: 'Strava Premium', subscription: { provider: 'Strava', price: 74.99, billingCycle: 'yearly', nextBillingAt: new Date('2027-02-10') } },
    ],
  },
  {
    space: 'subscriptions', name: 'Domains & Web', icon: 'globe',
    items: [
      { name: 'angelo.dev', subscription: { provider: 'Cloudflare', price: 19, billingCycle: 'yearly', nextBillingAt: new Date('2026-06-20'), autoRenews: false } },
    ],
  },
];

async function main() {
  console.log('Cleaning existing data...');
  await prisma.item.deleteMany();
  await prisma.category.deleteMany();

  console.log('Seeding the Life Vault...');
  for (const [index, cat] of CATEGORIES.entries()) {
    const kind = cat.space === 'gear' ? 'gear' : cat.space === 'documents' ? 'document' : 'subscription';
    await prisma.category.create({
      data: {
        space: cat.space,
        name: cat.name,
        slug: slugify(cat.space, cat.name),
        icon: cat.icon,
        sortOrder: index,
        items: {
          create: cat.items.map((item) => ({
            name: item.name,
            kind,
            status: item.status ?? 'Active',
            flagged: item.flagged ?? false,
            notes: item.notes,
            value: item.value,
            acquiredAt: item.acquiredAt,
            ...(item.gear && { gear: { create: item.gear } }),
            ...(item.document && { document: { create: item.document } }),
            ...(item.subscription && { subscription: { create: item.subscription } }),
          })),
        },
      },
    });
  }

  const counts = await prisma.item.groupBy({ by: ['kind'], _count: true });
  console.log('Seed completed:', counts.map((c) => `${c.kind}=${c._count}`).join(' '));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

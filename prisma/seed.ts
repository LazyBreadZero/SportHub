import 'dotenv/config';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'file:./dev.db';
import { PrismaClient } from '../generated/prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || 'file:./dev.db' });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Cleaning existing data...');
  await prisma.tripEquipment.deleteMany();
  await prisma.serviceRecord.deleteMany();
  await prisma.equipmentItem.deleteMany();
  await prisma.trip.deleteMany();
  await prisma.vendor.deleteMany();

  console.log('Seeding equipment...');
  
  // Cycling
  await prisma.equipmentItem.create({
    data: {
      name: 'Bianchi Gravel Bike',
      category: 'Bike',
      sport: 'Cycling',
      brand: 'Bianchi',
      purchaseDate: new Date('2021-06-15'),
      status: 'Ready',
    },
  });
  await prisma.equipmentItem.create({
    data: {
      name: 'Spandex Overalls (Biking Shorts)',
      category: 'Apparel',
      sport: 'Cycling',
      status: 'Ready',
    },
  });

  // Snowsports (Grouped Snowboarding and Skiing)
  await prisma.equipmentItem.create({
    data: {
      name: 'Jones Frontier Splitboard (2022/2023 edition)',
      category: 'Splitboard',
      sport: 'Snowsports',
      brand: 'Jones Snowboards',
      model: 'Frontier',
      purchaseDate: new Date('2022-12-21'),
      status: 'Ready',
    },
  });

  await prisma.equipmentItem.create({
    data: {
      name: 'Season Nexus Snowboard',
      category: 'Snowboard',
      sport: 'Snowsports',
      brand: 'Season',
      model: 'Nexus',
      purchaseDate: new Date('2023-12-15'),
      status: 'Ready',
    },
  });

  await prisma.equipmentItem.create({ data: { name: 'Ski Helmet', category: 'Helmet', sport: 'Snowsports', status: 'Ready' } });
  await prisma.equipmentItem.create({ data: { name: 'Ski Goggles', category: 'Goggles', sport: 'Snowsports', status: 'Ready' } });
  await prisma.equipmentItem.create({ data: { name: 'Black Trousers', category: 'Apparel', sport: 'Snowsports', status: 'Ready', notes: 'Zips together with jacket' } });
  await prisma.equipmentItem.create({ data: { name: 'Black Jacket', category: 'Apparel', sport: 'Snowsports', status: 'Ready', notes: 'Zips together with trousers' } });
  await prisma.equipmentItem.create({ data: { name: 'Terrex Ski Backpack', category: 'Backpack', sport: 'Snowsports', brand: 'Adidas', status: 'Ready' } });
  await prisma.equipmentItem.create({ data: { name: 'Snow Shovel', category: 'Safety', sport: 'Snowsports', status: 'Ready' } });
  await prisma.equipmentItem.create({ data: { name: 'Avalanche Poking Stick (Probe)', category: 'Safety', sport: 'Snowsports', status: 'Ready' } });

  // Golf
  await prisma.equipmentItem.create({ data: { name: 'Ping Set', category: 'Clubs', sport: 'Golf', brand: 'Ping', status: 'Ready' } });
  await prisma.equipmentItem.create({ data: { name: 'Callaway Driver', category: 'Clubs', sport: 'Golf', brand: 'Callaway', purchaseDate: new Date('2014-06-01'), status: 'Ready', notes: 'Almost 10 years old' } });

  // E-Foil
  await prisma.equipmentItem.create({ data: { name: 'SiFly Rider', category: 'Board', sport: 'E-Foil', brand: 'SiFly', purchaseDate: new Date('2024-05-01'), status: 'Ready', condition: 'New' } });

  // Hiking
  await prisma.equipmentItem.create({ data: { name: 'Hiking Boots', category: 'Boots', sport: 'Hiking', purchaseDate: new Date('2016-01-01'), status: 'Needs service', condition: 'Worn' } });

  // Spikeball
  await prisma.equipmentItem.create({ data: { name: 'Spikeball Pro Set', category: 'Game', sport: 'Spikeball', brand: 'Spikeball', status: 'Ready' } });

  // Tennis
  await prisma.equipmentItem.create({ data: { name: 'Tennis Racket (Needed)', category: 'Wishlist', sport: 'Tennis', status: 'Retired', notes: 'Need to buy new rackets and shoes' } });

  // Action Camera
  await prisma.equipmentItem.create({ data: { name: 'Insta 360 x3', category: 'Camera', sport: 'Action Camera', brand: 'Insta360', status: 'Ready', notes: 'Currently no selfie extension stick - need to buy' } });

  // Wetsuit
  await prisma.equipmentItem.create({ data: { name: 'Flashbomb Pro 4/3 Zip Free', category: 'Wetsuit', sport: 'Surfing', brand: 'Rip Curl', status: 'Ready' } });

  // Kite-Surfing
  await prisma.equipmentItem.create({ data: { name: 'Kite-Surfing Gear', category: 'Wishlist', sport: 'Kite-Surfing', status: 'Retired', notes: 'Someday I want this gear of my own' } });

  // Wakeboarding
  await prisma.equipmentItem.create({ data: { name: 'Wakeboarding Gear', category: 'Wishlist', sport: 'Wakeboarding', status: 'Retired', notes: 'Someday I want this gear of my own' } });

  // Mountaineering
  await prisma.equipmentItem.create({ data: { name: 'Mountaineering Helmet', category: 'Wishlist', sport: 'Mountaineering', status: 'Retired' } });
  await prisma.equipmentItem.create({ data: { name: 'Mountaineering Harness', category: 'Wishlist', sport: 'Mountaineering', status: 'Retired' } });

  // Bouldering
  await prisma.equipmentItem.create({ data: { name: 'Chalk Bag and Chalk', category: 'Accessory', sport: 'Bouldering', status: 'Ready' } });
  await prisma.equipmentItem.create({ data: { name: 'Bouldering Shoes', category: 'Wishlist', sport: 'Bouldering', status: 'Retired', notes: 'Need to buy' } });

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

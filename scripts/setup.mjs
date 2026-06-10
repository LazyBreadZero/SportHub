// Zero-config bootstrap: runs automatically before `npm run dev` / `npm run build`.
// Creates .env, generates the Prisma client, applies migrations, and seeds
// the database on first run — so a fresh clone only ever needs two commands:
//   npm install && npm run dev
import { execSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const run = (cmd) => execSync(cmd, { cwd: root, stdio: 'inherit' });

const envPath = join(root, '.env');
if (!existsSync(envPath)) {
  writeFileSync(envPath, 'DATABASE_URL="file:./prisma/dev.db"\n');
  console.log('[setup] created .env');
}

const dbExisted = existsSync(join(root, 'prisma', 'dev.db'));

run('npx prisma generate');
run('npx prisma migrate deploy');

if (!dbExisted) {
  console.log('[setup] fresh database — seeding the Life Vault…');
  run('npx prisma db seed');
}

console.log('[setup] ready.');

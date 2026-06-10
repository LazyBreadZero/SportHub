# GearVault — Life Vault

One quiet place for everything you own, hold, and renew: physical gear,
identity documents, and subscriptions — with deadlines, locations, and
values tracked in a single structured hub.

## ▶ View the app (pick one)

### Option A — One button, in the browser (GitHub Codespaces)

1. On the GitHub repo page, click the green **Code** button → **Codespaces** tab → **Create codespace**.
2. Wait ~2 minutes while it builds. A toast appears: **"Open in Browser"** — click it.
3. That's it. The app is running; the database is created and seeded automatically.

### Option B — Run locally (two commands)

Requires [Node.js LTS](https://nodejs.org) (v20+). Then:

```bash
git clone <this-repo> && cd SportHub   # or: download ZIP → unzip → open a terminal inside
npm install
npm run dev
```

Open **http://localhost:3000**. Everything else (env file, database,
migrations, seed data) is created automatically on first run.

Useful extras:

```bash
npm run db:reset   # wipe the local database and reseed the demo data
npm run build      # production build
```

> Hosting note: the app currently uses a local SQLite file, which is perfect
> for personal/local use but won't persist on serverless hosts like Vercel.
> When you want a hosted version, swap the datasource to Turso or Postgres —
> the Prisma schema is the only thing that needs to change.

## Using the vault

| Action | How |
| --- | --- |
| Switch Space (Gear / Documents / Subscriptions) | Segmented control, top center |
| Browse a category | Click a node on the dial, or rotate with ← → |
| See what needs attention | The feed on the right (default view) |
| Quick-Log a new entry | Press **Space**, or the **Log** button |
| Create a new category | Type a new name in the Quick-Log category field, pick an icon |
| Edit / flag / remove an entry | Expand its row → Edit / Flag / Remove |

## Architecture

- **Next.js 16 (App Router)** — Server Components fetch, Server Actions mutate, `useOptimistic` makes every log feel instant.
- **SQLite + Prisma** — one `Item` core with satellite tables per asset class (`GearDetail`, `DocumentDetail`, `SubscriptionDetail`), so new classes bolt on without touching existing ones.
- **Domain engines** — `lib/vault.ts` holds the pure urgency/metrics/attention engines, shared by server and client.
- **Tailwind v4 + Framer Motion** — subtractive black/near-black theme, spring-driven micro-interactions (`stiffness: 300, damping: 30`).

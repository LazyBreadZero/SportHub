# AI Agent Context: GearVault — Life Vault

You are operating inside **GearVault**, a structured "Life Vault" for tracking physical gear, identity documents, and subscriptions. Read these rules before changing anything.

## 1. Design doctrine (subtractive, Swiss, tactile)

- **No chaotic imagery.** Category visuals are monochrome Lucide micro-icons inside low-contrast bounding tiles (`.icon-tile`). Never reintroduce large cover images or overlapping floating cards.
- **Structure through hue, not lines.** Pure black background, one background step per tier (`--gv-bg` → `--gv-panel` → `--gv-raised` → `--gv-hover`). Avoid visible borders; use the ambient-occlusion shadow stacks baked into `.panel` / `.panel-raised`.
- **Typography:** geometric sans (`Inter`) with `tracking-tight` for names/data; `JetBrains Mono`, uppercase, wide tracking for labels, statuses, and dates.
- **Motion is mechanical, not floaty.** Standard spring everywhere: `{ type: 'spring', stiffness: 300, damping: 30 }`. Micro-interactions only (magnetic catch, pill slides, height expands). Animate `transform`/`opacity` only.
- **Attention states** are thin glowing vector lines (`.glow-line-warn`, `.glow-line-danger`), never saturated color blocks.

## 2. Information architecture

- **Tier 1 — Spaces** (`lib/spaces.ts`): `gear` | `documents` | `subscriptions`. The segmented control in the top bar switches them.
- **The Dial** (`components/dashboard/dial.tsx`): rotary category selector; nodes sit on a tick-marked ring, center hub shows the active space's headline metric.
- **Tier 2 — Categories** (`category-panel.tsx`): sequential structural rows with inline progressive disclosure (expand → facts → edit).
- **The hub stays clean:** global metrics strip + attention feed only. New features must fit this hierarchy, not add new floating chrome.

## 3. Data model (Prisma + SQLite, `prisma/schema.prisma`)

- `Category` (belongs to a space) → `Item` (shared lifecycle: status `Active|Wishlist|Archived`, flagged, value) → exactly one satellite detail row by kind: `GearDetail`, `DocumentDetail`, `SubscriptionDetail`.
- **To add a new asset class:** add a satellite table + extend `lib/spaces.ts`, the urgency engine in `lib/vault.ts`, and the Forge's quick-fact fields. Do not widen `Item` itself.
- DB access through `lib/db.ts` (`@prisma/adapter-better-sqlite3`). Client output lives in `generated/prisma` (gitignored; `scripts/setup.mjs` regenerates).

## 4. Application flow

- `app/page.tsx` (Server Component) fetches categories + items and hands them to `VaultProvider`.
- `lib/vault.ts` holds the **pure** domain engines (zod schemas, urgency, metrics, attention). They run on the server and re-run client-side over optimistic state — keep them deterministic (no `Math.random()`, no module-level `new Date()`).
- Mutations go through Server Actions in `app/actions.ts`, which return `ActionResult` discriminated unions (never throw for expected failures) and call `revalidatePath('/')`.
- `VaultProvider` applies `useOptimistic` ghosts (`pending: true`) so the dial/rows update instantly; failures toast via sonner and auto-revert. Category selection is **slug-based** so ghost categories survive id reconciliation.
- The Forge (`forge-modal.tsx`) opens with **Space**, validates with the shared zod schema, and closes optimistically.

## 5. Workflow

- `npm run dev` bootstraps everything (env, generate, migrate, seed) via `scripts/setup.mjs`.
- This is Next.js 16 — APIs may differ from your training data; check `node_modules/next/dist/docs/` before using framework APIs.
- Keep `npm run lint` and `npm run build` green; both currently pass clean.

# AI Agent Context: GearVault

Welcome, Agent. You are operating inside **GearVault**, a visually stunning, spatial interface for tracking athletic equipment.
Before making any changes, read these rules and architectural guidelines to maintain the high-quality, Awwwards-style standard of this codebase.

## 1. UI/UX Philosophy
- **No Boring Dashboards**: We explicitly avoid standard SaaS layouts (no left sidebars, no generic rectangular grids, no simple data tables).
- **Spatial UI**: The core navigation is an "Orbital Map" where `SportNodeComponent` elements float in 3D space (`components/dashboard/vault-scene.tsx`).
- **Motion First**: Use `Framer Motion` for all transitions. Use `spring` physics for layout shifts, and `easeInOut` for ambient movements.
- **Premium Aesthetics**: Use `mix-blend-screen` to drop black backgrounds out of 3D renders. Heavy use of glassmorphism (`backdrop-blur`), subtle gradients, and glowing accents.

## 2. Tech Stack & Nuances
- **Tailwind v4**: We are using Tailwind CSS v4. Theme variables are defined using `@theme inline` in `app/globals.css`. We do NOT use `tailwind.config.js` anymore.
- **Next.js 16 (App Router)**: We strictly use Server Components by default. We use `'use client'` only at the leaves (e.g., `vault-scene.tsx`, `add-gear-modal.tsx`).
- **Data Fetching**: Done at the root `app/page.tsx` (Server Component) using Prisma, then passed down as initial state to client components.
- **Mutations**: We use Next.js Server Actions in `app/actions.ts` (e.g., `addEquipment`, `updateEquipment`, `deleteEquipment`) to mutate the SQLite database and call `revalidatePath('/')`.

## 3. Database
- **Prisma & SQLite**: The schema is in `prisma/schema.prisma`.
- We use `@prisma/adapter-better-sqlite3` because standard Prisma SQLite drivers have edge-case issues in Next.js 15+ edge runtimes.
- To seed the database: `npx prisma db seed`. The script is located in `prisma/seed.ts`.

## 4. Key Files
- `app/page.tsx`: The orchestrator. Fetches data, calculates global stats, formats the `dynamicNodes`, and handles the `<MagneticHeader />`.
- `components/dashboard/vault-scene.tsx`: The heart of the app. Handles the 3D orbital layout, mouse parallax, light/dark mode glow transitions, and the Dossier popup.
- `components/dashboard/add-gear-modal.tsx`: A glassmorphic form for adding new gear. Contains a global event listener for the `Spacebar` quick-log hotkey.
- `components/dashboard/equipment-card.tsx`: Inline editing component that allows flipping between a view state and an edit state for equipment details.

## 5. Adding New Features
If you are asked to add a new feature:
1. Try to integrate it seamlessly into the spatial environment (e.g., floating widgets, modal overlays).
2. Ensure it supports both Light and Dark mode using the existing CSS variables.
3. Keep animations highly performant (animate `transform` and `opacity` only).

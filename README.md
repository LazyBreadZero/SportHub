# GearVault 🏂🎾🚲

> **A premium, motion-heavy, spatial interface for tracking your athletic equipment and expeditions.**

GearVault is not your standard CRUD dashboard. It is a design-led, Awwwards-style microsite that treats your sports gear like a premium museum archive. It features a spatial "Orbital Map" UI, real-time light/dark mode transitions with mix-blend rendering, and a robust Next.js 16 backend using SQLite.

## ✨ Features

- **Spatial Orbital Navigation**: Gear categories float in a 3D perspective environment.
- **Dossier Deep-Dives**: Smooth spring-animated expanding cards that reveal the exact condition, history, and service needs of your equipment.
- **Global Readiness Dashboard**: Real-time calculated metrics on total items, vault value, and overall readiness percentage.
- **Smart Warning System**: Orbital nodes glow with an amber pulse if any item within them requires service or repair.
- **Magnetic UX**: A fully interactive, cursor-tracking title and ambient dust particles for a premium, alive feel.
- **The Forge (Quick-Log)**: Press `Spacebar` globally to instantly pop open a glassmorphic modal and log new gear.

## 🛠 Tech Stack

- **Framework**: Next.js 16 (App Router, Server Actions)
- **Styling**: Tailwind CSS v4 (Inline Theme Variables)
- **Motion**: Framer Motion (Spring Physics, 3D Transforms, AnimatePresence)
- **Database**: SQLite
- **ORM**: Prisma (with `@prisma/adapter-better-sqlite3`)
- **Icons**: Lucide React

## 🚀 Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Initialize Database & Seed**
   ```bash
   npx prisma db push
   npx prisma db seed
   ```

3. **Run Development Server**
   ```bash
   npm run dev
   ```
   *Open [http://localhost:3000](http://localhost:3000) in your browser.*

## 💡 AI Context
If you are an LLM or Agent working on this codebase, please immediately read `AI_CONTEXT.md` for architectural guidelines, UI philosophy, and file structure rules.

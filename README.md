# Provena — Placement Intelligence Platform

> **Core rule:** Every skill on a student's profile is backed by stored evidence or stands honestly as a claim.

## Stack
- **Framework:** Next.js 15 (App Router, TypeScript, Tailwind CSS v4)
- **Database:** PostgreSQL 16 (zero-install embedded **PGlite** by default, or any `DATABASE_URL` via Docker Compose / Neon / Supabase) with Drizzle ORM, forced Row Level Security (`provena_app`), tamper-evident SHA-256 `audit_log` triggers, and DB-enforced `verified` evidence guard
- **UI & Motion:** Moondust & Forest Emerald design language (`#F6F4EE`, `#1E4D3B`, `#C27824`, `#111114`), local `@fontsource` typography (`Inter`, `IBM Plex Sans`, `JetBrains Mono`, `Playfair Display`), GSAP + `ScrollReveal`
- **Adapters:** Fixture Mode by default (zero paid keys required) with live toggles for GitHub, LeetCode, and LLM extraction

## Quick Start

```bash
npm install
npm run seed
npm run dev
```

Open `http://localhost:3000/login` and select a demo workspace:
- **Student:** Rahul Mehta (`rahul.mehta@hit.edu.in`)
- **T&P Officer:** Dr. Kavita Deshmukh (`kavita.deshmukh@hit.edu.in`)
- **Recruiter:** Ananya Nair (`ananya.nair@infosys.example`)

*(Demo password for email login: `provena-demo`)*

## Verification Scripts
- `npm run typecheck` — TypeScript check
- `npm run design-lint` — Enforces UI hygiene (no `<table>`, no emojis, no placeholder copy)
- `npm run test:unit` — Skill Proof Engine + Postgres RLS & trigger tests
- `npm run build` — Production build
- `npm run test:e2e` — Playwright browser flow across `390px`, `768px`, and `1440px`

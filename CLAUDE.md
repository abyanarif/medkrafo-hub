# Medkrafo Hub - ERP Departemen Media & Kreatif

## Struktur Folder

```
src/
├── app/                    # Next.js App Router pages
│   ├── (dashboard)/        # Layout group untuk halaman dashboard
│   │   ├── layout.tsx      # Sidebar + Header layout
│   │   ├── page.tsx        # Dashboard Overview
│   │   ├── jobdesk/        # Manajemen Jobdesk
│   │   ├── design-request/ # Kanban Tracking Request Desain
│   │   ├── content/        # Content Planner
│   │   ├── calendar/       # Kalender Terpadu
│   │   ├── staff/          # Direktori Staff & BPH
│   │   ├── sop/            # SOP Viewer & Editor
│   │   └── moodboard/      # Moodboard Desain
│   ├── request/            # Form publik request desain (Pemohon)
│   ├── layout.tsx          # Root layout
│   └── globals.css         # Tailwind + shadcn theme
├── components/
│   ├── ui/                 # shadcn/ui components
│   ├── layout/             # Sidebar, Header, RoleSwitcher
│   └── shared/             # Komponen reusable (StatusBadge, etc)
├── lib/
│   ├── db.ts               # Prisma client singleton
│   ├── utils.ts            # shadcn cn() utility
│   └── validations/        # Zod schemas
├── actions/                # Server Actions (mutasi data)
└── generated/prisma/       # Prisma generated client (gitignored)

prisma/
├── schema.prisma           # Database schema
├── seed.ts                 # Data dummy seeder
└── migrations/             # Database migrations
```

## Perintah Database

```bash
npx prisma generate          # Generate Prisma client
npx prisma migrate dev       # Jalankan migration (development)
npx prisma db seed            # Jalankan seeder
npx prisma studio            # Buka Prisma Studio (GUI database)
npx prisma migrate reset     # Reset database + re-seed
```

## Perintah Development

```bash
npm run dev                  # Start dev server (localhost:3000)
npm run build                # Production build
npm run lint                 # ESLint check
```

## Aturan Arsitektur

- **Framework:** Next.js 15+ App Router, TypeScript strict
- **Styling:** Tailwind CSS v4 + shadcn/ui. Jangan pakai CSS modules atau styled-components.
- **Database:** PostgreSQL (Supabase) via Prisma ORM. Singleton di `src/lib/db.ts`.
- **Mutasi data:** Gunakan Server Actions di folder `src/actions/` dengan validasi Zod.
- **Role/RBAC:** BPH (full access), STAFF (update status/konten), PEMOHON (submit & track request saja).
- **Komponen khusus:**
  - Kalender: `@fullcalendar/react`
  - Kanban: `@hello-pangea/dnd`
  - Moodboard grid: `react-masonry-css`
- **Import alias:** `@/` = `src/`
- **Prisma client import:** `import { PrismaClient } from "@/generated/prisma/client"`
- **Prisma types import:** `import type { Role, ... } from "@/generated/prisma/client"`
- **Jangan** commit file `.env`. Gunakan `.env.example` sebagai template.

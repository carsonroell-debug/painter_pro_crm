# Painter Pro CRM

A lightweight CRM for painting contractors. Manage clients, create estimates with line items, track jobs, and send invoices — all from one place.

Built for **Cut N Roell** painting contractors.

![Dashboard](screenshots/dashboard.png)
![Estimates](screenshots/estimates.png)

## Features

- Email/password auth (Supabase)
- Clients CRUD with search
- Estimates with line items, tax calc, and status tracking
- Convert accepted estimates into jobs
- Jobs with scheduling and status management
- Invoices with paid/unpaid tracking
- Dashboard with summary cards and recent activity
- Per-user data isolation via Row Level Security
- Money stored as integer cents, displayed as dollars
- Mobile responsive with sidebar navigation

## Tech Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS + shadcn/ui
- Supabase (Auth + Postgres + RLS)
- React Hook Form + Zod
- Vitest (26 unit tests)
- ESLint + Prettier

## Supabase Setup

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run `supabase/schema.sql`
3. Then run `supabase/rls.sql`
4. Optionally run `supabase/seed.sql`
5. Go to **Settings > API** and copy your project URL and anon key
6. Create `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## Local Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Scripts

```bash
npm run dev       # Development server
npm run build     # Production build
npm test          # Run 26 unit tests
npm run lint      # Lint code
npm run format    # Format with Prettier
```

## Project Structure

```
src/
├── app/
│   ├── (app)/              # Authenticated routes
│   │   ├── dashboard/
│   │   ├── clients/
│   │   ├── estimates/
│   │   ├── jobs/
│   │   ├── invoices/
│   │   └── settings/
│   ├── login/
│   └── signup/
├── components/
│   ├── ui/                 # shadcn/ui components
│   ├── app-shell.tsx       # Sidebar + topbar layout
│   ├── client-form.tsx
│   ├── estimate-form.tsx
│   ├── invoice-form.tsx
│   └── job-form.tsx
├── lib/
│   ├── supabase/           # Supabase client (browser + server + middleware)
│   ├── format.ts           # Money formatting, calc, status labels
│   ├── schemas.ts          # Zod validation schemas
│   ├── types.ts            # TypeScript interfaces
│   └── utils.ts            # cn() helper
└── middleware.ts            # Auth route protection
supabase/
├── schema.sql              # Table definitions
├── rls.sql                 # Row Level Security policies
└── seed.sql                # Optional sample data
```

## Deploy to Vercel

1. Push code to GitHub
2. Import into [Vercel](https://vercel.com)
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy

## License

MIT

# AI Studio

Create Anything with AI. A multi-tenant creative studio built with Next.js 16, PostgreSQL and Prisma 7.

**Status: Phase 1 is complete, with the wallet and tenancy foundation from Phase 2.** No AI generation, file storage or payment is connected yet. Those screens say so and cannot spend credits. See [TODO.md](TODO.md).

## Run it locally

You need Node.js 22 or newer and a PostgreSQL database.

```bash
npm install
cp .env.example .env      # set DATABASE_URL, DIRECT_URL and AUTH_SECRET (npx auth secret)
npx prisma generate
npm run db:deploy         # create the tables
npm run db:seed           # create the plans
npm run dev
```

On Windows PowerShell use `Copy-Item .env.example .env`.

Open http://localhost:3000 and register. While no email provider is set, the confirmation link is printed in the terminal.

Make yourself an administrator, then open `/admin`:

```bash
npm run admin:role -- you@example.com SUPER_ADMIN
```

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` / `npm run lint` | Static checks |
| `npm test` | Unit tests, no database needed |
| `npm run test:integration` | Credits, accounts and admin rules. Needs `TEST_DATABASE_URL` |
| `npm run test:e2e` | Browser tests on the production build. Needs `E2E_DATABASE_URL` |
| `npm run db:migrate` | Create a migration after editing the schema |
| `npm run db:deploy` | Apply migrations |

Both test databases must be migrated first and are emptied by the tests. To migrate one, run `db:deploy` with `DIRECT_URL` set to it. Run `npx playwright install chromium` once before the browser tests.

## Documentation

- [Architecture](docs/ARCHITECTURE.md): structure, decisions, and the design for the AI and billing layers
- [Deployment on Railway](docs/DEPLOYMENT-RAILWAY.md)
- [Deployment on Vercel](docs/DEPLOYMENT.md)
- [TODO](TODO.md): what is left, by phase

## Edit before launch

- `src/config/plans.ts`: prices and credit allocations are placeholders
- `src/app/(marketing)/terms` and `privacy`: drafts. Set `legalReviewed` in `src/config/site.ts` after a review
- `src/config/testimonials.ts`: empty, so the section is hidden until you add real quotes

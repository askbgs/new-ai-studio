# TODO

## Done
- Phase 1: project, design system, database, authentication, dashboard, marketing site
- From Phase 2: personal workspaces, roles, credit wallet, plans and prices
- From Phase 6: user search, suspend and reactivate, credit adjustment, audit log

## Needs you
- [ ] Decide real prices and credit allocations (`src/config/plans.ts`)
- [ ] Email account (Resend or SMTP). Google OAuth client, if you want Google sign-in
- [ ] Google sign-in has not been tested against Google. Test it once credentials exist
- [ ] Legal review of the terms and privacy pages
- [ ] A native reader should check the Tamil and Sinhala sample text (`poster-data.ts`)

## Phase 2: SaaS foundation
- [ ] **Monthly credit renewal, for the free plan too. Without it, credits arrive once, at sign-up**
- [ ] Payment interface with Stripe and PayHere adapters, checkout, webhooks, cancellation
- [ ] Credit packs and credit expiry
- [ ] Team invitations, member roles, switching workspaces

## Phase 3: Image studio
- [ ] OpenRouter adapter and seeded model registry
- [ ] Inngest jobs, status endpoint, cancel, retry
- [ ] Storage adapter, signed uploads, file type and size checks
- [ ] Remaining components: ModelSelector, PromptEditor, AspectRatioSelector, StyleSelector, UploadDropzone, GenerationProgress, GenerationCard
- [ ] Library search, filters, favourites, rename, delete, share links

## Phase 4: Video studio
## Phase 5: Poster, social, product photography, prompt assistant, brand kit
- [ ] Server-side poster rendering to PNG, building on `src/components/marketing/poster.tsx`

## Phase 6: Admin
- [ ] Plans, models, jobs, feature flags, maintenance mode, announcements

## Phase 7: Production
- [ ] `npm audit` reports `effect` and `mysql2` inside the Prisma command-line tool. The running app does not load either. Update Prisma 7 when a patched release is out; do not accept the suggested downgrade to 6
- [ ] Error monitoring, cleanup of expired tokens and rate limit rows, performance pass, security audit

Turn a module on by setting `enabled: true` in `src/config/modules.ts`, only after it works with a real provider.

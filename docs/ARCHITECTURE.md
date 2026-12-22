# Architecture

## Layers

```
src/app          Pages and API routes. Thin: read input, call a service, render.
src/components   ui (shadcn style), dashboard, studio, gallery, billing, admin, marketing, auth
src/services     Business operations: users, tenants, admin, dashboard, assets, contact
src/lib          auth, db, credits, billing, email, security, http, validations
src/config       Environment, modules (feature flags), plans, site
prisma           Schema, migrations, seed
tests            unit, integration (real PostgreSQL), e2e (real browser and SMTP)
```

Services never read cookies. Pages and routes get identity from `src/lib/auth/context.ts` and pass IDs in.

## A request

1. `src/proxy.ts` redirects visitors with no session cookie. Convenience only.
2. Every API route is built with `route()` (`src/lib/http/route.ts`), which checks origin, session, role, rate limit and Zod schema, in that order.
3. `getContext()` loads the user and membership from the database. Tenant and role never come from the browser.
4. Expected failures throw `AppError`, whose message is safe to show. Anything else is logged and returned as a generic 500 with a reference.

## Decisions

| Decision | Reason |
| --- | --- |
| Auth.js v5, pinned to `5.0.0-beta.32` | v4 cannot sign in from a server route, which `/api/auth/login` needs. v5 is still published as a beta, so upgrade it deliberately. |
| JWT session plus `sessionVersion` | Auth.js supports passwords only with JWT. The version is checked in the database on each request, so suspension, password reset and "sign out everywhere" act at once. |
| Google does not auto-link to a password account | Prevents account takeover through an address someone else registered first. |
| Workspace created on email confirmation | Unconfirmed sign-ups cannot collect free credits. |
| Rate limits in PostgreSQL | Shared by all serverless instances with no extra service. Move to Redis if this becomes hot. |
| Cache Components off | Nearly every signed-in page is per request. |
| Prisma 7, not 8 | 8 is a release candidate. |
| CSP allows inline scripts | Next.js inlines its bootstrap. Nonces would make every marketing page dynamic. |

Differences from the original brief:

- `GeneratedAsset.isFavorite` is not a column. Favourites are per user (`AssetFavorite`), and the API will return a computed `isFavorite`.
- Three tables were added: `PlanPrice` (one price per gateway, currency and interval), `CreditReservation`, and `RateLimitBucket`.
- `GeneratedAsset` has `deletedAt`, so removing a file from storage can be retried.

## Credits

`src/lib/credits/credit.service.ts` is the only code that changes a balance.

| Step | Balance | Reserved | Ledger row |
| --- | --- | --- | --- |
| Reserve 30 | -30 | +30 | `RESERVATION` -30 |
| Settle at 12 | +18 | -30 | `SETTLEMENT` +18 |
| or release | +30 | -30 | `REFUND` +30 |

- Reserving is a conditional `UPDATE`, so parallel requests cannot overspend.
- A reservation closes once. A late webhook and a poll can both report completion safely.
- The charge never exceeds the amount reserved, which is what the person agreed to.
- The ledger adds up to the balance. Triggers block edits and deletes; `CHECK` constraints block negative balances.

## Planned: AI providers (Phase 3)

OpenRouter is the first adapter. Every provider implements the same interface, so direct OpenAI, Gemini, fal, Replicate, Veo, Kling or Runway adapters can be added without touching the studios.

```ts
interface AIProviderAdapter {
  readonly slug: string;
  isConfigured(): boolean;
  submit(request: NormalizedRequest, signal: AbortSignal): Promise<{ providerJobId: string } | { result: NormalizedResult }>;
  getStatus?(providerJobId: string): Promise<NormalizedStatus>;
  cancel?(providerJobId: string): Promise<void>;
  verifyWebhook?(headers: Headers, rawBody: string): Promise<NormalizedStatus>;
}
```

Job flow: create the `GenerationJob` and reserve in one transaction, send an Inngest event, submit, then wait for a webhook or poll, copy the file to storage, settle. `AIProvider.credentialEnvVar` names the variable that holds a key; keys are never stored in the database. The UI shows only settings listed on the `AIModel` row.

## Planned: payments (Phase 2)

Stripe and PayHere sit behind one interface (`createCheckout`, `parseWebhook`, `openPortal`, `cancel`). Only a verified webhook changes a subscription or grants credits. `WebhookEvent` is unique on source and external ID, and the grant uses the same ID as its idempotency key. PayHere has no equivalent of Stripe's hosted portal, so plan management for it will be built into the billing page.

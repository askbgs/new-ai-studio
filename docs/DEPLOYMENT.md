# Deploy to Vercel

Steps marked **later** have no code behind them yet and are listed so that the order is clear.

1. **Create the PostgreSQL database.** Use Neon or Supabase, in a region near your users. Set the Vercel function region to match it.
2. **Get two connection strings.** Pooled for `DATABASE_URL`, direct for `DIRECT_URL`. For least privilege, give the app's role only SELECT, INSERT, UPDATE and DELETE, and use the owner role only in `DIRECT_URL`.
3. **Storage account.** Later, Phase 3.
4. **AI API keys.** Later, Phase 3 (`OPENROUTER_API_KEY`).
5. **Stripe and PayHere.** Later, Phase 2.
6. **Inngest.** Later, Phase 3.
7. **Push to GitHub.** `.env` is ignored. Check with `git status` before the first commit.
   ```bash
   git init && git add . && git commit -m "Phase 1: foundation"
   git branch -M main
   git remote add origin <your repository URL>
   git push -u origin main
   ```
8. **Import the repository in Vercel.** The framework is detected. Keep the default build command, `npm run build`. Choose Node.js 22 or newer.
9. **Set environment variables** for Production:

   | Variable | Value |
   | --- | --- |
   | `DATABASE_URL` | Pooled connection |
   | `AUTH_SECRET` | Output of `npx auth secret`. Different for each environment |
   | `AUTH_URL`, `APP_URL` | `https://your-domain`, with no trailing slash. Must match the address people use, or sign-in is refused |
   | `RESEND_API_KEY` and `EMAIL_FROM` | Email over HTTPS. Or use the SMTP variables below |
   | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `EMAIL_FROM` | Your mail provider. Registration stays closed without these |
   | `SUPPORT_EMAIL` | Inbox for the contact form |
   | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional. Redirect URI: `https://your-domain/api/auth/callback/google` |

   Preview deployments need their own database and `APP_URL`. Never point them at production.
10. **Run migrations** from your computer or CI, with `DIRECT_URL` set to production:
    ```bash
    npm run db:deploy
    npm run db:seed
    ```
    Run `db:deploy` before each release that adds a migration. It is not part of the build, so a preview build can never change the production database.
11. **Deploy**, then open `/api/health`. It should return `{"status":"ok"}`.
12. **Webhooks.** Later: `/api/webhooks/stripe`, `/api/webhooks/payhere`, `/api/webhooks/ai/[provider]`.
13. **Custom domain.** Add it in Vercel, then update `AUTH_URL`, `APP_URL` and the Google redirect URI, and redeploy.
14. **Test production.** Register with a real address, confirm it, sign in, reset the password, then run `npm run admin:role` and adjust a test user's credits. Generation tests come with Phase 3.

## Running somewhere else

For Railway, see [DEPLOYMENT-RAILWAY.md](DEPLOYMENT-RAILWAY.md).

Rate limits identify callers by `x-real-ip`, which Vercel and Railway set themselves. Behind any other proxy, make sure the proxy overwrites that header, or callers can forge it.

## Logs

The server writes one JSON object per line. An error shown to a user includes a reference that matches `id` in the `api.unhandled` log line. An error monitoring service is not connected yet (Phase 7).

# Deploy to Railway

1. Push this folder to its own GitHub repository.
2. In Railway, create a **new project** and add **PostgreSQL**.
3. Add a service from the GitHub repository. The first deployment fails until the variables are set.
4. In the service's **Settings**:

   | Setting | Value |
   | --- | --- |
   | Build command | `npm run build` |
   | Pre-deploy command | `npm run release` |
   | Start command | `npm start` |
   | Healthcheck path | `/api/health` |

   `release` applies migrations and adds missing plans. It is safe to run on every deployment.
5. Under **Networking**, generate a domain.
6. Set the variables:

   | Variable | Value |
   | --- | --- |
   | `DATABASE_URL`, `DIRECT_URL` | `${{Postgres.DATABASE_URL}}` for both. Use your database service's name if it is not `Postgres` |
   | `AUTH_SECRET` | 32 or more random characters |
   | `AUTH_URL`, `APP_URL` | `https://your-domain`, with no trailing slash |
   | `RESEND_API_KEY`, `EMAIL_FROM` | Railway blocks SMTP below the Pro plan. The sender must be on a domain verified in Resend |
   | `SUPPORT_EMAIL` | Inbox for the contact form |

7. Deploy, then open `/api/health`. It should return `{"status":"ok"}`.
8. Register on the site. To become an administrator, run this in the database's query view:
   ```sql
   UPDATE "User" SET role = 'SUPER_ADMIN' WHERE email = 'you@example.com';
   ```

Settings are kept in the dashboard because Railway no longer accepts `railway.json` for new services.

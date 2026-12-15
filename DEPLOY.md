# Deployment (Vercel)

One Vercel project serves both apps from a single domain:

- Static SPA: `apps/web/dist` (Vite build)
- API: `api/index.ts` serverless function → Express app in `apps/api/src`
- SPA fallback rewrites in `vercel.json` (`/api/*` goes to the function, everything else to `index.html`)

## Deploy

```powershell
npm run build          # sanity check locally (optional)
npx vercel deploy --prod
```

## Environment variables

Set these in the Vercel project (Settings → Environment Variables). Values in
`vercel.json` are local placeholders so the API boots without a database;
replace them with real Supabase values for production data:

| Variable | Used by | Notes |
| --- | --- | --- |
| `SUPABASE_URL` | API function | Real project URL, e.g. `https://<ref>.supabase.co` |
| `SUPABASE_ANON_KEY` | API function | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | API function | Server-side only; never expose to the web app |
| `VITE_SUPABASE_URL` | Web build | Same Supabase URL; build-time variable, needs a rebuild after changing |
| `VITE_SUPABASE_ANON_KEY` | Web build | Supabase anon key |
| `VITE_API_BASE_URL` | Web build | Already set to `/api/v1` (same origin) in `vercel.json` |

Also configure in Supabase Auth: site URL = your production domain, and allow
`https://<your-domain>/**` as a redirect URL.

## Temporary deployments

`npx vercel deploy --prod --temporary` creates a deployment without logging
in. Claim it into your Vercel account from the deployment page so it keeps
working after the temporary window, then add the environment variables above
and redeploy.

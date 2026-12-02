# WorkSphere

WorkSphere is a multi-tenant company workspace with a public product site, Supabase authentication, organization onboarding, configurable product areas, company policy settings, and an Express API.

## Local setup

Requirements: Node.js 22 or newer, npm, and a Supabase project (or the Supabase CLI for a local database).

1. Install the workspace dependencies:

   ```powershell
   npm install
   ```

2. Apply the database migrations to the Supabase project. The latest migration, `202612020001_company_workspaces.sql`, creates the company settings model, admin checks, and the organization registration RPC used by onboarding.

   ```powershell
   npx supabase db push
   ```

3. Configure the web app in `apps/web/.env.local`:

   ```dotenv
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   VITE_API_BASE_URL=http://localhost:4000/api/v1
   ```

4. Configure the API in `apps/api/.env`:

   ```dotenv
   PORT=4000
   NODE_ENV=development
   FRONTEND_URL=http://localhost:5173
   SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY
   ```

   Keep the service-role key server-side. Never add it to the web app or commit it.

5. In Supabase Authentication settings, set the local site URL to `http://localhost:5173` and allow `http://localhost:5173/**` as a redirect URL. Configure email confirmation as required by your environment.

6. Start the API and web app in separate terminals:

   ```powershell
   npm run dev:api
   ```

   ```powershell
   npm run dev:web
   ```

   Open `http://localhost:5173`.

## Checks

```powershell
npm run typecheck
npm test
npm run build
```

## Product and policy notes

Company product selections and policy baselines are stored in `organization_settings.settings`. Product selections control the workspace navigation and the corresponding API product routes. Only organization admins can update these settings; the database RLS rules also protect role assignment and company settings from ordinary members.

Plan selection is currently a workspace preference. Billing and payment processing are not integrated, and choosing a paid plan does not charge an organization. The public pricing is indicative and should be confirmed before commercial launch. The privacy and terms pages are launch drafts and require review and deployment-specific legal details.

## SEO and deployment

The public pages include titles, descriptions, Open Graph metadata, SoftwareApplication structured data, and a `robots.txt` that excludes private workspace routes. The production deployment must provide SPA route fallback to `index.html`, configure the final canonical domain, and publish a domain-specific sitemap before launch.

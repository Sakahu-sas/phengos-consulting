# Organisation Website — Stage 1 Foundation

A starter foundation for a two-front organisation website:
- Public website: root domain / `www` subdomain
- Admin portal: `admin.yourdomain.com`
- Shared navy, gold and white design system
- HTML, CSS and vanilla JavaScript
- Supabase is planned for database, authentication and storage
- GitHub + Vercel are planned for source control and deployment

## What's included
- `index.html`: public homepage
- `pages/`: starter public pages
- `admin/index.html`: admin login visual shell (not connected to authentication)
- `admin/dashboard.html`: dashboard visual shell (preview only)
- `assets/css/variables.css`: shared brand and typography tokens
- `assets/css/global.css`: shared components and base styles
- `assets/css/public.css`: public website styles
- `assets/css/admin.css`: admin styles
- `assets/js/`: small frontend behaviours

## Run locally
Open the folder in VS Code and use the Live Server extension, or run a local static server from the project root:
`python -m http.server 8000`
Then visit `http://localhost:8000`.

## Deployment plan
Use one GitHub repository and one Vercel project. Configure the root domain for the public site and `admin.yourdomain.com` as an additional domain. In Stage 2/3, route the admin hostname to the `/admin` entry point using Vercel rewrites or a dedicated Vercel project if isolation is preferred. The admin route must remain protected by real authentication and backend authorization; hiding the URL is not security.

## Before production
1. Replace all placeholder organisation name, logo, copy, contact details and social URLs.
2. Connect Supabase and create database tables.
3. Enable Supabase Auth and role-based access for multiple administrators.
4. Configure Row Level Security (RLS) for every table and storage bucket.
5. Implement CMS forms, live previews, publishing workflow and moderation.
6. Add spam protection, validation, audit logs and backups.
7. Test mobile, accessibility and security.

## Important
This is a Stage 1 frontend foundation. Login, publishing, review submission, social link management and contact form delivery are not operational yet. Never put a Supabase service-role key in browser code.

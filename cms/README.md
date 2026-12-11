# Acoustific CMS

This is a standalone Payload CMS app for the existing Acoustific website. It
keeps the existing Express payment backend and static HTML pages separate.

## Local setup

Use Node.js `24.22.3` or newer in the Node 24 line. The required version is
pinned in `.node-version`. In this workspace it is installed at
`%LOCALAPPDATA%\Programs\node-v24.22.3`.

In PowerShell, from the repository root:

```powershell
$nodeHome = Join-Path $env:LOCALAPPDATA 'Programs\node-v24.22.3'
$env:PATH = "$nodeHome;$env:PATH"
Set-Location .\cms
npm.cmd install
npm.cmd run dev
```

Local development uses the existing ignored `.env` file with SQLite. The
production configuration belongs only in the ignored `.env.production.local`;
do not copy it into `.env` or commit either file. Then open
`http://localhost:3001/admin` and create the first administrator.

The local database is SQLite (`payload.db`) and is excluded from Git. Local
uploads are stored in the `media` directory. Payload is open source; hosting
and managed database or object-storage costs depend on the provider.

## Import existing website content

The public website content has been imported into the local CMS: informational
pages, product cards, blog articles, project-gallery entries, and their
referenced images. Cart, payment, order-confirmation, and test-payment pages
are intentionally excluded because they are transactional flows, not CMS
content.

To run or refresh the import from the repository root:

```powershell
Set-Location .\cms
npm.cmd run import:website
```

The importer updates only records it previously imported and skips conflicting
slugs owned by other CMS records. Rerunning it refreshes imported records from
the current HTML source, so do not rerun it after editing imported content
unless you want to restore the website copy.

## Content collections

- **Pages**: page type, hero, reusable sections, trust badges, contact data,
  imported page text, metadata, and related images.
- **Products**: prices, product details, source URLs, availability, images,
  options and features.
- **Projects**: case studies, images, stats and testimonials.
- **Blog**: articles, categories, cover images and featured status.
- **Media** and **Users**: image uploads and CMS administrator accounts.

Published content and media are publicly readable. Creating or editing content
requires an authenticated administrator.

Example REST endpoints (published content only):

- `http://localhost:3001/api/pages?depth=2`
- `http://localhost:3001/api/products?depth=2`
- `http://localhost:3001/api/projects?depth=2`
- `http://localhost:3001/api/blog?depth=2`

The current website does not yet read these endpoints, so changes in Payload do
not automatically update the live HTML pages. Connecting the frontend is a
separate step. Set `CORS_ORIGIN` in the deployment environment to the exact
public website origin before connecting it.

## Hostinger deployment preparation

The existing Hostinger app shown in hPanel is the website's Express app. Do not
replace its deployment or change its root directory for Payload. Create a
separate Node.js app on a subdomain such as `cms.acoustific.com`, with this
repository's `cms` directory as its app root. Hostinger's Agent confirmed that
the Business plan supports a separate Node.js website and lists Node.js
`18.x`, `20.x`, `22.x`, and `24.x`. It does not guarantee the exact patch version
in advance; verify the selected runtime is at least `22.23.5` or `24.22.3`.

Do not store production SQLite data or media uploads in the deployed app
directory. Hostinger's Node.js deployments can replace app files during
redeploys. This setup therefore uses Supabase PostgreSQL and Supabase Storage
through its S3-compatible API for production, while local development continues
to use SQLite and local media. Supabase may have separate usage limits or
charges.

For the CMS app, configure:

- Build command: `npm run build`
- Start command: `npm start` (uses Hostinger's `PORT`, with `3001` as the local
  default)
- App root: `cms`
- Environment variables: set the production values in hPanel; do not upload
  `.env.production.local` or any other real `.env` file.

Before deployment:

1. Create a Supabase project and a PostgreSQL connection string. Use the
   connection string provided by Supabase; keep its password private.
2. Create a Supabase Storage bucket named `acoustific-media` and make it public,
   since website pages and CMS media are publicly readable.
3. Enable the S3 protocol in Supabase Storage settings and generate
   server-side S3 credentials. Keep the secret access key private.
4. Configure the Supabase project URL, S3 endpoint, region, bucket, access key,
   and secret key in hPanel.
5. Set `DATABASE_DRIVER=postgres`, `MEDIA_STORAGE_PROVIDER=supabase-s3`,
   `PAYLOAD_PUBLIC_URL=https://cms.acoustific.com`, and a newly generated
   production `PAYLOAD_SECRET`. Never reuse the local secret or upload a real
   `.env` file.
6. Point `cms.acoustific.com` to the new app and enable HTTPS. Keep the existing
   `acoustific.com` Express app and its root directory unchanged.

PostgreSQL requires migrations in production. Once the Supabase connection is
configured, generate and review the initial migration with
`npm run migrate:create -- initial-schema`, then apply pending migrations with
`npm run migrate` before the CMS serves traffic. Repeat that workflow for later
schema changes.

For a first deployment from the full private repository, run
`npm run import:website` once from the `cms` app root after the database and
storage are configured to seed the public website content and images. This
command needs the repository's `Home` and `public` folders alongside `cms`.
Do not rerun it after editing imported content unless you intend to restore
the original website copy. Database backups are managed through Supabase;
media backups are managed through the object-storage provider. The existing
website is not yet connected to this production CMS.

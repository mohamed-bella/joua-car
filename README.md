# JOUA CAR

A mobile-friendly car-rental website built with Next.js App Router, PostgreSQL, Drizzle ORM and signed Cloudinary uploads. The starter inventory and photos are based on the organized car folders.

## Local setup

1. Install Node.js 22 or newer.
2. Install packages with `npm install`.
3. Copy `.env.example` to `.env.local` and fill in `DATABASE_URL`, `ADMIN_PASSWORD` and `SESSION_SECRET`.
4. Run `npm run db:setup` to create the PostgreSQL tables and upsert the six starter cars.
5. Start the site with `npm run dev` and open `http://localhost:3000`.
6. Open `/admin/login` and enter the value set in `ADMIN_PASSWORD`.

The admin password is read only on the server. Sessions use a signed, HTTP-only cookie and expire after eight hours. Never commit `.env.local` or expose `CLOUDINARY_API_SECRET` to the browser.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string. Use a pooled connection URL for a serverless host. |
| `ADMIN_PASSWORD` | The single password used by the admin sign-in form. |
| `SESSION_SECRET` | Random secret of at least 32 characters used to sign admin sessions. |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary account name. |
| `CLOUDINARY_API_KEY` | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | Server-only Cloudinary secret used to sign image uploads. |
| `NEXT_PUBLIC_SITE_URL` | Public canonical site URL, including `https://`, used in metadata and sitemap. |
| `NEXT_PUBLIC_WHATSAPP_PHONE` | Optional WhatsApp number in international digits, without `+` or spaces. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Optional public contact email. |

## PostgreSQL and Cloudinary

The schema is in `src/lib/db/schema.ts`. Run `npm run db:push` after changing it. `npm run db:seed` adds the initial six vehicle records. The public rental form stores inquiries in `rental_inquiries`, and the admin request page lets you update each request's status.

The admin photo uploader requests an upload signature from the server and sends image files directly to Cloudinary. New images are stored under the `joua-cars` folder and delivered with automatic format and quality settings. The original organized photos are also bundled under `public/cars` so the site has a visual preview. After configuring Cloudinary, run `npm run images:cloudinary` to upload the 23 starter photos, update their database URLs, and write `data/cloudinary-vehicle-images.json`. To run the complete database and Cloudinary workflow in one command, use `npm run cars:sync`.

The scripts load `.env.local` automatically. If a value begins with `#`, keep it quoted (for example, `ADMIN_PASSWORD="#your-password"`) because dotenv treats an unquoted `#` as a comment.

## Vercel deployment

1. Import this project into Vercel and add a PostgreSQL database through a Vercel Marketplace provider. Use its pooled `DATABASE_URL`.
2. Add the environment variables above in Vercel Project Settings. Set a unique, long admin password and a separate random `SESSION_SECRET`.
3. With the production `DATABASE_URL` available locally, run `npm run db:setup` once to initialize the tables and starter inventory.
4. Set `NEXT_PUBLIC_SITE_URL` to the final public domain and redeploy so canonical URLs, social metadata and `sitemap.xml` use it.

Vercel detects Next.js automatically. Database migrations are deliberately not run during every deployment; initialize or update the database explicitly with `npm run db:setup` or `npm run db:push`.

## SEO and content

The site includes server-rendered fleet pages, per-car metadata and canonical URLs, Open Graph metadata, JSON-LD for the rental business and individual cars, plus a generated `robots.txt` and `sitemap.xml`. Set real rental prices, transmission, fuel, seating, luggage and contact details in the admin dashboard before publishing those claims.

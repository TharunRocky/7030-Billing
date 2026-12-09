# 70/30 Billing App

A modern, offline-first point-of-sale and shop billing application for **70/30 – Coffee and Healthy Eats**.

## Stack
- Next.js App Router, React and TypeScript
- Tailwind CSS
- MongoDB for shared persistence
- IndexedDB + LocalStorage for offline-first billing
- Browser-native printing for 58mm / 80mm thermal receipts
- jsPDF for date-range sales report exports

## Run locally
1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and configure MongoDB and login credentials.
   - Set a unique `APP_USER` and strong `APP_PASSWORD` for the administrator.
   - Set `STAFF_USER` and `STAFF_PASSWORD` for the billing-only staff login. Staff can create bills and view products; only admin can change products and view reports/dashboard.
   - Generate `SESSION_SECRET` with `openssl rand -base64 48` and paste the output into `.env.local`.
   - Keep `.env.local` private and never commit it.
4. Run `npm run dev` and open http://localhost:3000.

MongoDB can be left unconfigured while trying the local fallback, subject to the app's configured login endpoint. Never commit `.env.local` or share database credentials.

## Shop branding
The shop logo is stored at `public/images/shop-logo.webp`. Replace that file to update the logo while keeping the same path.

## Thermal printing
Generate Bill saves the bill locally before opening the receipt preview. Select 58mm or 80mm and use **Print invoice** or Ctrl+P. Configure the same paper width in the printer driver/browser print settings. The thermal invoice uses the browser's native print flow; PDF export remains available for sales reports.

## Scripts
- `npm run dev` – development server
- `npm run build` – production build
- `npm run start` – production server
- `npm run lint` – ESLint
- `npm run typecheck` – TypeScript validation

## Authentication and security
- Login is validated on the server using `APP_USER` and `APP_PASSWORD`; credentials are not prefilled in the UI.
- Successful login creates a signed, 12-hour session in an `HttpOnly`, `SameSite=Strict` cookie. The signing key is `SESSION_SECRET` and must be unique and private.
- Logout expires the cookie. The browser checks the server session rather than trusting a LocalStorage flag.
- All application data API routes (products, categories, bills, dashboard, reports and seed) require a valid server session. The health endpoint remains public for deployment probes.
- Login has a basic per-process attempt throttle. It is not shared across multiple app instances; configure rate limiting at your hosting provider/reverse proxy before public deployment.

Role access: `APP_USER` / `APP_PASSWORD` creates an admin session; `STAFF_USER` / `STAFF_PASSWORD` creates a staff session. Staff can generate bills and view the product list. Admin-only pages and API routes protect product/category changes, dashboard metrics and sales reports. Credentials are environment-based shared logins, not individual database-managed staff accounts.

## Recent updates
- Thermal invoice print now keeps the receipt outside hidden print-only controls; supports the selected 58mm or 80mm width.
- Sales reports show day-wise totals, bill counts and a grand total. PDF export includes the shop logo and summary only; no individual bill details.
- Products support optional compressed image uploads; images appear in the product catalog and billing menu.
- Dashboard replaces average bill value with most ordered products, ranked by units sold across recorded bills.


## Vercel deployment checklist
1. Push this repository to GitHub and import it into Vercel as a Next.js project.
2. Create a MongoDB Atlas cluster, create a least-privilege database user, allow Vercel connectivity (for a first test you may temporarily allow `0.0.0.0/0`, then tighten network access where possible), and copy the application connection string.
3. Add the environment variables in Vercel Project Settings → Environment Variables: `MONGODB_URI`, `MONGODB_DB`, `APP_USER`, `APP_PASSWORD`, `STAFF_USER`, `STAFF_PASSWORD`, and `SESSION_SECRET`. Generate a random session secret (at least 32 characters). Use different strong passwords for admin and staff. Apply to Production and Preview only as appropriate.
4. Redeploy after setting environment variables. Verify login, create a test bill, sync it, and verify the admin daily report from a second device.
5. Configure object storage before uploading many product images. The current version stores compressed product images as data URLs in MongoDB; for production, move images to Vercel Blob or Cloudinary and store only the returned image URL in MongoDB. This requires adding the storage token and upload API integration; it is a separate deployment task and is not configured by the current environment variables.
6. Enable automated MongoDB backups, use HTTPS (Vercel provides it), keep secrets out of Git, and test offline bill creation plus reconnect/sync. Vercel's local filesystem and in-memory data are not durable across deployments or serverless instances; MongoDB is the shared persistent store.

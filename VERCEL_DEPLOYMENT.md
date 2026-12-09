# 70/30 Billing App — Vercel deployment

## Architecture
- Vercel hosts the Next.js app and API routes.
- MongoDB Atlas is the persistent shared database for products, categories and synced bills.
- Browser IndexedDB/LocalStorage keeps bills available on the device while offline; pending bills sync when connectivity returns.
- Product images are currently compressed and stored as data URLs in MongoDB. Before adding many/high-resolution images, integrate object storage such as Vercel Blob or Cloudinary and persist only image URLs in MongoDB.

## 1. Prepare MongoDB Atlas
1. Create a MongoDB Atlas account and a new project/cluster.
2. In Database Access, create a database user with a strong unique password. Do not use the Atlas account password.
3. In Network Access, allow the app's outbound access. For initial testing, `0.0.0.0/0` is commonly used with serverless hosting because outbound IPs can vary; protect this with a strong database password and least-privilege database user. Prefer Atlas/Vercel networking or fixed egress if available in your plan.
4. Choose Connect → Drivers and copy the Node.js connection string. Replace the password placeholder and URL-encode special characters in the password.
5. Use a database name such as `billing_app`.

## 2. Prepare credentials
Set unique values for:
- `APP_USER`: administrator username
- `APP_PASSWORD`: administrator password (at least 12 characters)
- `STAFF_USER`: billing staff username
- `STAFF_PASSWORD`: billing staff password (at least 12 characters)
- `SESSION_SECRET`: random secret with at least 32 characters. Generate one with `openssl rand -base64 48`.

The admin can manage products/categories and access dashboard/reports. Staff can create bills and view the product list, but cannot change products or access sales reports/dashboard. These are environment-configured shared logins, not individual staff accounts.

## 3. Deploy to Vercel
1. Push the project to a private GitHub repository.
2. Sign in to Vercel and choose Add New → Project. Import the repository.
3. Framework preset should be Next.js. Keep the default build command (`next build`) and output settings.
4. Under Project Settings → Environment Variables, add:
   - `MONGODB_URI` = Atlas connection string
   - `MONGODB_DB` = `billing_app`
   - `APP_USER`
   - `APP_PASSWORD`
   - `STAFF_USER`
   - `STAFF_PASSWORD`
   - `SESSION_SECRET`
5. Add variables to Production and Preview only if you want preview deployments to access the same database. Consider a separate test database and credentials for Preview.
6. Deploy. Any environment-variable change requires a new deployment.
7. Open the deployed URL and test both roles in separate browser sessions.

## 4. Smoke-test before real use
- Sign in as admin; add a product and category.
- Sign in as staff in a private/incognito window; confirm the product list is visible, but edit/add controls and reports/dashboard are not available.
- Attempt to call admin-only APIs while signed in as staff; they should return HTTP 403.
- Create bills while online and confirm they appear in the admin's daily sales report.
- Create a bill offline, reconnect, and confirm it syncs exactly once.
- Download the daily report PDF and verify the logo, day-wise totals, bill counts and grand total.
- Test the app on the actual phone/tablet and thermal printer.

## 5. Product image storage (recommended before production scale)
The current upload flow compresses images in the browser but stores the resulting data URL in MongoDB. This is okay for a small trial, but it makes product documents larger and increases database/network usage. Configure Vercel Blob or Cloudinary in a follow-up change:
1. Create a storage account/container and generate a private upload token/API credential.
2. Add the token as a Vercel environment variable (never expose a private token in browser code).
3. Add a server upload endpoint that validates the admin session, file type and file size, then uploads the file to the object store.
4. Store only the returned image URL/key in MongoDB and update the product UI to use it.
5. Configure deletion/replacement behavior so unused images do not accumulate.

## 6. Operational safeguards
- Enable MongoDB Atlas backups and periodically test a restore.
- Keep `.env.local` out of Git; never paste secrets into chat or screenshots.
- Use separate credentials for Production and Preview.
- Review database access and rotate credentials if exposed.
- Vercel's filesystem is ephemeral and serverless instances do not share in-memory state. Do not rely on local server files or process memory for permanent records. MongoDB is the shared durable store; browser offline storage is device-local until sync succeeds.

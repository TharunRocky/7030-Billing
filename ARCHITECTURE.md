# Architecture

The app is a Next.js App Router application. MongoDB is the preferred server-side store.
The browser writes bills to IndexedDB first, then attempts synchronization. Each bill has a
stable bill number and the sync API uses an upsert keyed by that number, making retries safe.
LocalStorage keeps a lightweight cache/fallback for categories, products and bill history.

## Offline guarantees
- Bill creation is committed to IndexedDB before network activity.
- A failed sync leaves the bill queued.
- Online events and app startup trigger sync attempts.
- Server sync is idempotent by `billNumber`.

## Security note
The simple environment-based login is suitable only for a trusted, single-shop prototype.
For public deployment, replace it with hashed credentials, secure server sessions, CSRF
protection, rate limiting and role-based access.

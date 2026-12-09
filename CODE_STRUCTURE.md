# Code structure

- `src/app`: pages, layout, styles and API routes.
- `src/components`: navigation, authentication guard and sync indicator.
- `src/lib`: MongoDB, local persistence, offline queue, sync and PDF helpers.
- `src/types`: shared TypeScript domain types.

Client-side fallback is deliberately handled in the browser because API route handlers
cannot access a user's LocalStorage or IndexedDB.

# 70/30 Billing App – Production Readiness Checklist

This project is improved, but it is **not yet certified or fully production-ready**. Complete and verify the items below before using it for live shop operations or exposing it to the public internet.

## Implemented in this update
- [x] Server validates the configured administrator and staff credentials from environment variables.
- [x] No default username/password is prefilled in the login form.
- [x] Successful login issues a signed 12-hour `HttpOnly`, `SameSite=Strict` session cookie.
- [x] Session signature and expiry are checked by the server.
- [x] Logout expires the session cookie.
- [x] UI checks the server session instead of trusting a LocalStorage username flag.
- [x] Product/category read and bill-sync APIs require an authenticated session.
- [x] Product/category mutations, dashboard and sales-report APIs require an administrator session.
- [x] Staff UI hides product-management controls and sales/report navigation.
- [x] Basic per-process login attempt throttling and common security response headers added.
- [x] `.env.example` documents the required secret settings.

## Required before production

### 1. Authentication and access control
- [ ] Replace environment-configured shared admin/staff credentials with database-backed individual user accounts.
- [ ] Add per-user roles, password hashing (Argon2id or bcrypt), password change/reset and account disable flows.
- [ ] Add password hashing (Argon2id or bcrypt), password change/reset and account disable flows.
- [ ] Move login throttling to a shared store or hosting/WAF layer; current in-memory throttling resets on restart and is not shared across instances.
- [ ] Add session revocation/rotation and an explicit idle timeout policy.
- [ ] Add CSRF protection/origin validation for state-changing routes as deployment architecture requires.
- [ ] Never deploy with example credentials or a placeholder `SESSION_SECRET`.

### 2. MongoDB and data integrity
- [ ] Create a production MongoDB database user with least-privilege access; do not use an Atlas owner account.
- [ ] Restrict Atlas Network Access to the hosting environment; avoid `0.0.0.0/0` where possible.
- [ ] Add and verify indexes: unique `bills.billNumber`, bill `createdAt`, product `name/categoryId`, category `slug`.
- [ ] Add schema validation and server-side validation for all API inputs (prices, quantities, dates, IDs, image sizes and bill totals).
- [ ] Make bill sync idempotent and verify duplicate/retry behaviour under concurrent requests.
- [ ] Use atomic/transactional updates for stock deductions and other multi-document operations when inventory is introduced.
- [ ] Configure automated backups, point-in-time recovery and perform a restore drill.
- [ ] Decide data retention and deletion policies for customer or transaction data.

### 3. Billing and offline correctness
- [ ] Make bill-number allocation safe across multiple devices and simultaneous cashiers. Current counter is browser-local and can collide between devices.
- [ ] Test offline bill creation, browser restart, reconnection, duplicate sync, retry and partial failure scenarios.
- [ ] Define conflict handling if the same product price or category changes while a device is offline.
- [ ] Decide whether a bill is immutable after printing; implement void/refund/correction records rather than silently editing completed bills.
- [ ] Verify all monetary calculations use integer paise or a decimal-safe approach; do not rely on floating-point arithmetic for financial totals.
- [ ] Add tests for rounding, discounts, taxes, empty carts and large quantities.

### 4. GST, invoices and shop operations
- [ ] Confirm whether the shop needs GST-compliant invoices; add GSTIN, HSN/SAC, tax rates, taxable value, CGST/SGST/IGST and invoice numbering rules if applicable.
- [ ] Confirm receipt fields and legal wording with the shop/accountant before live use.
- [ ] Test 58mm and 80mm printers on the actual operating system, browser and printer driver.
- [ ] Verify paper width, margins, logo contrast, long item names, multi-page receipts and cut behaviour.
- [ ] Add payment methods (cash/UPI/card), amount received, change due and payment reconciliation if required.
- [ ] Add cash drawer opening/closing and shift reconciliation if multiple staff operate the shop.

### 5. Product images and files
- [ ] Move product images from Base64 fields in MongoDB/LocalStorage to object storage (S3, Cloudinary or equivalent) before the catalog grows.
- [ ] Validate file MIME type and actual image content, enforce upload-size/dimension limits and strip metadata.
- [ ] Add image deletion/cleanup and broken-image handling.
- [ ] Ensure local storage quotas and offline cache eviction are handled gracefully.

### 6. Deployment and operations
- [ ] Deploy behind HTTPS with secure environment variables and a documented secret-rotation process.
- [ ] Configure production domain, allowed origins, reverse-proxy rate limiting and firewall rules.
- [ ] Add structured logs, error monitoring, uptime checks and alerts for failed bill sync/database outages.
- [ ] Add health/readiness probes that distinguish application health from database readiness.
- [ ] Add graceful MongoDB connection handling and production connection-pool settings.
- [ ] Configure CI to run lint, typecheck, unit tests, integration tests and production build on every change.
- [ ] Add automated dependency/security scanning and a patch/update process.
- [ ] Test restore, rollback and deployment procedures.

## Verification still outstanding
Dependency installation timed out in the build environment during this update. Run these commands in the target environment and resolve all errors before release:

```bash
npm install
npm run lint
npm run typecheck
npm run build
```

Then run end-to-end tests against a staging MongoDB database and actual receipt printer hardware.

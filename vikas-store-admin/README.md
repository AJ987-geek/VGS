# Vikas General Store — Admin App (`vikas-store-admin`)

Standalone mobile-first admin application for **Vikas General Store**, deployed on its own subdomain (`manage.<domain>`). Never link to this app from the customer website.

## 1. Local Setup

```bash
cd vikas-store-admin
npm install
cp .env.example .env
```

Edit `.env` with your Supabase project values (only the **anon** key — never use a `service_role` key):

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
```

Start the dev server (runs on port `5174` so it doesn't collide with the customer storefront):

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

## 2. Subdomain Deployment (`manage.<domain>`)

1. **Create a separate hosting project** on Vercel, Netlify, or Cloudflare Pages pointing to the `vikas-store-admin` repository/folder.
   - Build command: `npm run build`
   - Output directory: `dist`
   - Add SPA fallback rewrite (`/* -> /index.html`, status `200`).
2. **Environment variables**: Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the hosting dashboard.
3. **DNS**: Add a `CNAME` record for `manage` pointing to your hosting provider's target (e.g., `cname.vercel-dns.com` or `<site>.netlify.app`), and enable HTTPS.
4. **Supabase Auth URLs**:
   - In Supabase Dashboard → **Authentication → URL Configuration**, add `https://manage.<domain>` to **Additional Redirect URLs**.
   - In **Authentication → Providers → Email**, disable **Allow new users to sign up** (or keep owner accounts created manually in the dashboard) and ensure TOTP MFA or Email OTP is enabled for the second login step.
   - Verify the owner's UUID exists in `admin_users` with `role = 'owner'`.
5. **Search Engine Protection**: `index.html` includes `<meta name="robots" content="noindex, nofollow">` and `public/robots.txt` disallows all crawlers. Optionally also add the HTTP header `X-Robots-Tag: noindex, nofollow` in your host config.

---

## 3. Security Testing Checklist

Run these checks before going live to confirm that **logged-out visitors** and **non-owner accounts** cannot view admin screens or change any data.

### A. Logged-Out Visitor Checks
- [ ] **Direct URL access**: Open `https://manage.<domain>/products`, `/products/new`, `/products/bulk`, `/categories`, `/banners`, and `/settings` in an incognito window → every route redirects immediately to `/login`.
- [ ] **No data leakage**: Open DevTools → Network while on `/login` → confirm no `products`, `categories`, `banners`, or `store_settings` queries are made before signing in.
- [ ] **Direct Supabase REST write test**: Using the public `VITE_SUPABASE_ANON_KEY` (without a user JWT), attempt `POST`/`PATCH`/`DELETE` on `products`, `categories`, `banners`, `store_settings`, and upload to `product-images` → Supabase RLS must return `401`/`403` and modify `0` rows.
- [ ] **No account enumeration**: Enter a non-existent email and a real email with a wrong password on `/login` → both show the exact same generic error message.
- [ ] **Brute-force throttling**: Fail login 5 times in a row → the form locks for 60 seconds with a countdown, and refreshing the page keeps the lock active.
- [ ] **Search engine blocking**: Fetch `https://manage.<domain>/robots.txt` → returns `User-agent: *` and `Disallow: /`. Inspect `<head>` → `<meta name="robots" content="noindex, nofollow">` is present.

### B. Non-Owner Account Checks
Create a test user in Supabase Auth who is **not** in `admin_users` (or has a role other than `'owner'`).
- [ ] **UI login blocked**: Sign in with the non-owner email + password on `/login` → they are signed out immediately, see only the generic error, and never reach `/products`.
- [ ] **Direct API write test with non-owner JWT**: Obtain the non-owner's access token and attempt `INSERT`/`UPDATE`/`DELETE` on `products`, `categories`, `banners`, `store_settings`, and `admin_users` → Supabase RLS must reject every write (`403` / `0` rows affected).
- [ ] **Storage upload test with non-owner JWT**: Attempt to upload a file to the `product-images` bucket using the non-owner's JWT → Supabase Storage RLS must reject the upload.

### C. Owner Session & Safety Checks
- [ ] **Two-step verification**: Sign in as the owner → confirm Step 2 (TOTP code or Email OTP) is required before any admin screen loads.
- [ ] **Inactivity timeout**: Leave the admin tab idle for 30 minutes → session is automatically cleared and redirected to `/login` with the inactivity notice.
- [ ] **Logout**: Tap **Log out** → session is cleared and browser Back button cannot re-open admin screens.
- [ ] **Delete confirmations**: Attempt to delete a product, category (with and without products), and banner → confirmation dialog always appears first.

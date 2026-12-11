# FitForge advance – Gym & Fitness Website (Next.js + MongoDB + Cloudinary)

Full-stack gym website: public site, membership management, admin panel with analytics, Meta Pixel, storage monitoring.
Stack: Next.js 14 (App Router) · TypeScript · Tailwind CSS · MongoDB Atlas (Mongoose) · Recharts · Cloudinary · Vercel.

## 1. Local setup

```bash
npm install
cp .env.example .env.local     # then fill in values
npm run seed                   # demo data + admin user (uses ADMIN_EMAIL / ADMIN_PASSWORD)
npm run dev                    # http://localhost:3000   admin: /admin/login
```

Required env vars: `MONGODB_URI`, `AUTH_SECRET` (32+ chars), `ADMIN_EMAIL`, `ADMIN_PASSWORD` (10+ chars), `NEXT_PUBLIC_SITE_URL`.
Optional: `CLOUDINARY_*` (uploads + media usage), `MONGODB_STORAGE_LIMIT_MB`, `GYM_TIMEZONE` (default `Asia/Kolkata`).

Seed commands:
- `npm run seed` – inserts demo content only into empty collections, refreshes demo members/bookings/analytics.
- `npm run seed:reset` – wipes content first, then seeds.
- `npm run create-admin` – create/reset an admin without demo data.

## 2. MongoDB Atlas
1. Create a free cluster → Database Access: add a user → Network Access: allow `0.0.0.0/0` (needed for Vercel) → Connect → Drivers → copy the URI into `MONGODB_URI` (add a db name such as `/fitforge`).

## 3. Cloudinary
Create an account, copy Cloud name / API key / API secret into `.env.local`. Admin image fields get an **Upload** button; Storage page shows real usage from the Cloudinary Admin API. Without keys you can still paste image URLs.

## 4. Deploy to Vercel
1. Push this folder to GitHub.
2. Vercel → New Project → import repo (framework: Next.js is auto-detected).
3. Add all environment variables from `.env.example` (set `NEXT_PUBLIC_SITE_URL` to your live URL).
4. Deploy. Then run the seed **once from your computer** with the same `MONGODB_URI` (`npm run seed`).
5. Open `/admin/login`, sign in, go to **Settings** to set gym details, SEO and Meta Pixel.
6. Add your domain in Vercel → Domains; update `NEXT_PUBLIC_SITE_URL` and redeploy.

## 5. What's inside
- **Public pages:** Home, About, Our Gym, Programs, Personal Training, Yoga (+ schedule), Workout Plans, Membership, Trainers + profiles, Transformations, Before/After, Blog + posts, Testimonials, FAQ, Contact (map, hours, WhatsApp, Call), Free Trial / Gym Visit booking, Registration, Privacy, Terms. Light/dark mode, responsive.
- **Membership:** registration → `Pending`; admin Approve (starts today, ends after plan duration) / Reject; edit, search, filter by status/plan, CSV export (formula-injection safe, health notes excluded). Active memberships past their expiry date flip to `Expired` automatically when the admin loads.
- **Admin (`/admin`):** dashboard KPIs, analytics (daily/weekly/monthly visitors, registrations, plan popularity, trial trends, top pages, top clicks, devices, sources), CRUD for plans, programs, trainers, workouts, classes, facilities, testimonials, gallery, blogs, FAQs, pages, banners, bookings, enquiries; settings (gym details, hero, SEO, Meta Pixel, payments, alert threshold); storage dashboard.
- **Security:** bcrypt password hashing, JWT in HttpOnly cookie, middleware + per-route server-side auth checks, zod validation on public forms, field whitelisting on admin writes, honeypot + rate limiting, security headers, secrets only in server env.

## 6. Meta Pixel
Settings → Meta Pixel: enter the numeric Pixel ID and enable. The pixel loads **only after the visitor accepts cookies**. Events: `PageView`, `ViewContent` (plans, trainers, blog posts), `Lead` (any form success), `Contact` (WhatsApp/Call clicks). Each event is sent once per page. Only generic labels (e.g. `content_name`) are sent. Names, phones, emails and health notes never go to Meta, and Meta's automatic form/button collection is disabled.

## 7. Honest notes / limits
- **Payments are not active.** The plan page and registration say so. Payment status stays "Not configured" until you implement a provider adapter (Razorpay/Stripe) with real credentials.
- **Analytics are first-party and real.** Demo analytics, members and bookings are flagged `isDemo` and labelled in the admin; untick **Include demo data** to see only real traffic. Visitor counts are anonymous and exclude bots.
- **Storage page** shows provider-returned numbers; anything a provider doesn't return shows "Unavailable". The Atlas usage bar compares against `MONGODB_STORAGE_LIMIT_MB`, which you set (Atlas does not expose the tier limit to the driver).
- Rate limiting is in-memory per serverless instance. For heavy traffic, swap it for Upstash/Redis.
- Demo images hot-link Unsplash; replace them with your own via Admin uploads. Demo people and numbers are fictional. Privacy Policy and Terms are templates: have them reviewed for your jurisdiction.
- Health notes are stored in plain text in MongoDB. Enable Atlas encryption at rest and restrict admin access appropriately.

# BirdieFund — Deployment Guide

## Prerequisites
- Node.js 18+
- A [Supabase](https://supabase.com) project
- A [Stripe](https://stripe.com) account (test mode)
- A [Vercel](https://vercel.com) account

---

## 1. Supabase Setup

### Create Project
1. Go to [supabase.com](https://supabase.com) → New Project
2. Copy **Project URL** and **Anon Key** from Settings → API
3. Copy **Service Role Key** from the same page

### Run Schema
1. Go to SQL Editor in Supabase Dashboard
2. Paste the contents of `supabase/schema.sql`
3. Click **Run** to create all tables, triggers, and seed data

### Storage (for winner proofs)
1. Go to Storage → New Bucket → Name it `proofs`
2. Set bucket to **Public**
3. Add policy: Allow authenticated users to upload

### Disable Email Confirmation (for development)
1. Go to Authentication → Providers → Email
2. Turn OFF "Confirm email"

---

## 2. Stripe Setup

### Create Products
1. Go to **Products** → Add Product
2. Create **Monthly Plan**: £9.99/month recurring
3. Create **Yearly Plan**: £99.99/year recurring
4. Copy each **Price ID** (starts with `price_`)

### Get API Keys
1. Go to **Developers** → API Keys
2. Copy **Publishable key** and **Secret key** (test mode)

### Set up Webhooks
1. Go to **Developers** → Webhooks → Add endpoint
2. URL: `https://your-domain.com/api/webhooks/stripe`
3. Select events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
4. Copy the **Webhook signing secret**

---

## 3. Environment Variables

Create `.env.local` from the template:

```bash
cp .env.local.example .env.local
```

Fill in all values:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_MONTHLY_PRICE_ID=price_...
STRIPE_YEARLY_PRICE_ID=price_...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 4. Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Create Admin User
1. Register a user normally
2. In Supabase Dashboard → Table Editor → profiles
3. Find the user and change `role` to `admin`

---

## 5. Deploy to Vercel

### Via CLI
```bash
npm i -g vercel
vercel
```

### Via Dashboard
1. Push to GitHub
2. Import repo in [vercel.com/new](https://vercel.com/new)
3. Add all environment variables from `.env.local`
4. Update `NEXT_PUBLIC_APP_URL` to your Vercel domain
5. Deploy

### Post-Deploy
- Update Stripe webhook URL to your Vercel domain
- Verify all routes work
- Create admin user via Supabase Dashboard

---

## Architecture Overview

```
src/
├── app/
│   ├── api/              # Backend API routes
│   │   ├── admin/        # Admin-only endpoints
│   │   ├── auth/         # Auth endpoints
│   │   ├── charities/    # Charities CRUD
│   │   ├── scores/       # Score management
│   │   ├── subscriptions/# Stripe checkout/cancel
│   │   └── webhooks/     # Stripe webhooks
│   ├── admin/            # Admin dashboard pages
│   ├── auth/             # Login/Register pages
│   ├── charities/        # Public charities page
│   ├── dashboard/        # User dashboard pages
│   └── pricing/          # Pricing page
├── components/
│   ├── layout/           # Navbar, Sidebar, Footer
│   └── ui/               # Reusable UI components
├── lib/
│   ├── supabase/         # Supabase client configs
│   ├── store.ts          # Zustand state management
│   └── stripe.ts         # Stripe configuration
├── types/                # TypeScript definitions
└── middleware.ts          # Route protection
```

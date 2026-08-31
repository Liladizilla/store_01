# Realm Limited Company Store

A premium skincare and wellness storefront for Realm Limited Company, built with React, Vite, GSAP motion, Supabase, and Flutterwave.

## Overview

This project is a polished storefront designed for an international client with a modern luxury aesthetic. It includes:

- premium landing page with motion-driven hero animation
- product listing and filtering
- product detail page with quantity selection
- cart drawer with persisted cart state
- checkout form and order summary
- secure payment flow using Flutterwave
- backend order sync and verification through Supabase

## Tech stack

- React + Vite
- Tailwind CSS
- React Router
- GSAP for animation
- Supabase for backend data and order persistence
- Flutterwave for payment processing

## Local setup

```bash
npm install
cp .env.example .env
npm run dev
```

## Environment variables

Create a real `.env` file from `.env.example` and fill in your values.

```env
VITE_SUPABASE_URL=https://your-project-url.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_FLUTTERWAVE_PUBLIC_KEY=FLWPUBK_TEST-xxxxx
```

Important:

- The Flutterwave public key is safe to expose in the frontend.
- The Flutterwave secret key must be stored only in Supabase secrets, never in the browser or committed to source control.

```bash
supabase secrets set FLUTTERWAVE_SECRET_KEY=FLWSECK-xxxxx
```

## Supabase setup

1. Create a Supabase project.
2. Run the migrations in the `supabase/migrations` folder.
3. Deploy the verification function:

```bash
supabase functions deploy verify-payment
```

This project expects the database tables and policies for orders, order items, and stock updates to exist before live payments are used.

## Payment flow

The app creates an order in Supabase before payment is attempted. Once Flutterwave reports success, the client-side callback is not trusted alone. The frontend calls the `verify-payment` edge function, which verifies the transaction server-to-server with Flutterwave and then marks the order as paid only when the amount, currency, and reference match the stored order.

## Important security note

Sensitive files such as `.env` and local build artifacts are ignored by Git so credentials are not pushed to GitHub.

## Scripts

```bash
npm run dev
npm run build
npm run preview
```

## Deployment notes

This app is ready for static hosting such as Vercel or Netlify, with Supabase and Flutterwave handling the backend and payment parts.

## GitHub

Push this repo to GitHub with:

```bash
git init
git branch -M main
git remote add origin https://github.com/Liladizilla/store_01.git
git add .
git commit -m "Initial storefront setup"
git push -u origin main
```


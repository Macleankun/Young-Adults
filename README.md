# Young Adults · Youth Ministry — Lilongwe Central SDA

A modern, installable (PWA), mobile-first Next.js (App Router + TypeScript + Tailwind CSS) website for the **Lilongwe Central Seventh-day Adventist Church Young Adults Ministry**, designed for one-click deployment on **Vercel** with **Supabase** integration via Vercel Storage.

## Features Built

- **Multi-Page Routing & WhatsApp Rich Previews**: Shareable routes (`/`, `/dinner`, `/studies`, `/studies/[id]`, `/events`, `/events/[id]`, `/prayer`, `/beliefs`, `/about`, `/join`, `/admin`) with server-rendered Open Graph cards ([opengraph-image.tsx](src/app/opengraph-image.tsx)).
- **Smart Contact & RSVP Routing**:
  - **Dinner WhatsApp RSVPs** route directly to **Gift Tchukambiri** (`+265 (0) 993 961 668`).
  - **General Ministry Inquiries** route directly to **Maclean Banda** (`+265 998 538 892`).
  - **Bank Account (`1009606536`) & Airtel Money (`0984347819`)** are directly visible on `/dinner` with one-tap Copy buttons.
- **Dinner Proof-of-Payment & Ticket Checklist**: Attendees can submit their payment reference and optional compressed receipt screenshot on `/dinner`, feeding directly into Gift’s verification checklist in `/admin`.
- **One-Tap WhatsApp Sharing, Venue Directions & Evening FAQ**: Tracked “Share on WhatsApp” buttons across pages, Google Maps Directions for **Edge Water Court, Area 47** and **Lilongwe Central SDA Church**, live countdown, `.ics` + Google Calendar downloads, Evening Program timeline, and Dinner FAQ accordion.
- **Clickable Bible Verses & 2027 Topic Suggestions**: Study scriptures open directly on BibleGateway, and youth members can propose 2027 Bible study topics on `/studies`.
- **Prayer Request Wall (`/prayer`)**: Submit anonymous or named prayer requests either publicly (with an **“I Prayed”** counter) or privately to ministry leaders only.
- **Installable Mobile App (PWA)**: Web App Manifest ([manifest.ts](src/app/manifest.ts)) using your AY logo (`public/images/logo.png`) for “Add to Home Screen” on iOS & Android.
- **Built-in Link & Service Analytics + No-Code CMS (`/admin`)**:
  - Tracks 20 actions (Google Form clicks, Gift RSVPs, Maclean Inquiries, WhatsApp shares, Bank/Airtel copies, Directions, Photo Albums, Poster zooms, Calendar adds, Scriptures, Prayers, Payment Proofs, Shoe Box notes, and Star Ratings) alongside Vercel Web Analytics.
  - Password-protected **Leader Hub** at `/admin` to view analytics, verify Dinner payments, answer/moderate The Shoe Box, read private/public prayers, plan topic suggestions, and publish new Home Updates, Bible Studies, or Events from your phone without editing code.

---

## Deploying to Vercel + Connecting Supabase (Same Hub)

1. Push this folder to GitHub and connect it to your Vercel project.
2. In Vercel → **Settings → Environment Variables**, set:
   - `ADMIN_PASSWORD` = a strong secret password for `/admin`
   - `NEXT_PUBLIC_SITE_URL` = `https://young-adults-six.vercel.app` (or your custom domain)
3. In the same Vercel project → **Storage** tab → click **Create Database → Supabase** (free tier). Vercel automatically injects `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
4. Open your Supabase project → **SQL Editor → New Query**, paste `supabase/schema.sql`, and click **Run**.
5. Redeploy once on Vercel — all analytics, Shoe Box Q&A, Prayer Wall, Dinner Payments, Topic Suggestions, and No-Code CMS publishing will persist permanently in Postgres!

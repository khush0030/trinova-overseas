# Trinova Overseas

Production launch site for [trinovaoverseas.in](https://trinovaoverseas.in) — direct Indian exporter of premium Cavendish G-9 bananas from the Nimar belt of Madhya Pradesh to international markets.

## Stack

- Next.js 16.2.4 (App Router)
- React 19.2.5
- TypeScript 5.7
- Deployed on Vercel

## Local development

```bash
npm install
npm run dev
```

App runs at `http://localhost:3000`.

## Build

```bash
npm run build
npm start
```

## Project layout

```
app/
  layout.tsx         # Root layout + SEO metadata
  page.tsx           # Server entry, renders landing
  landing-page.tsx   # Client component — full landing UI
  globals.css        # All page styles, responsive breakpoints
public/
  assets/            # Product photography (10 images)
  og-image.jpg       # Open Graph share image
```

## Deployment

Auto-deploys on push to `main` via Vercel. Production domain: `trinovaoverseas.in`.

## Certifications referenced

FSSAI · APEDA · Mundra port export operations.

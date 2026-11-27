# Trinova Overseas — Launch Plan

A step-by-step guide to take the static `index.html` mockup and ship it as the production website on the existing Next.js 16 / React 19 setup at `trinova-overseas`.

---

## 0. What you have now

- **Static prototype**: `trinova-site/index.html` + `trinova-site/assets/*.jpg` (the file just sent — single-file HTML with inline CSS and JS, fully working when opened in a browser)
- **Next.js scaffold**: the existing `trinova-overseas` repo with an empty "Coming soon" page (`app/page.tsx`), Tailwind not installed, plain CSS in `app/globals.css`
- **Domain**: assumed to be `trinovaoverseas.com` (used in the email address `ysbhatia@trinovaoverseas.com`)
- **Hosting target**: assumed Vercel (default for Next.js)

The plan ports the prototype into the Next.js project, sets up images correctly, and ships it.

---

## 1. Image inventory & where each one is used

All images live in `public/assets/` once moved into the Next.js project. Each filename below corresponds to the file in `trinova-site/assets/`.

| File in `public/assets/` | Original WhatsApp file | Used in section | Role |
|---|---|---|---|
| `hero-bunch.jpg` | `WhatsApp_Image_2026-04-27_at_6_32_53_PM.jpeg` | **Hero** (small circle, top-right) | Cut hand on field — anchors the "harvest" feel |
| `farm-tree-1.jpg` | `WhatsApp_Image_2026-04-27_at_6_32_53_PM__1_.jpeg` | **Hero** (large oval, primary) | Tree-mounted bunch, vertical orientation — perfect for the tall oval frame |
| `farm-tree-2.jpg` | `WhatsApp_Image_2026-04-27_at_6_32_54_PM.jpeg` | **Farm section** (top-left, primary) | Bunch-on-plant shot, looks great as the lead farm photo |
| `product-detail.jpg` | `WhatsApp_Image_2026-04-27_at_6_32_54_PM__1_.jpeg` | **Product specs** (right column, vertical) | Tight close-up of dense hands — pairs with the spec table |
| `plantation-wide.jpg` | `WhatsApp_Image_2026-04-27_at_6_32_54_PM__2_.jpeg` | **Farm section** (bottom-right, inset) | Wide multi-bunch plantation view — gives sense of scale |
| `packhouse.jpg` | `WhatsApp_Image_2026-04-27_at_6_32_55_PM.jpeg` | **Process section** (recommended addition — see §6) | Red crates being filled — the only authentic packhouse shot |
| `farm-tree-3.jpg` | `WhatsApp_Image_2026-04-27_at_6_32_55_PM__1_.jpeg` | *Reserve / Open Graph image* | Strong vertical bunch, alt option for hero |
| `farm-tree-4.jpg` | `WhatsApp_Image_2026-04-27_at_6_32_55_PM__2_.jpeg` | *Reserve* | Backup farm photo |
| `canopy.jpg` | `WhatsApp_Image_2026-04-27_at_6_32_56_PM.jpeg` | **Hero** (tiny accent circle) + **Farm decorative** | Sky-with-leaves, atmospheric |
| `leaf.jpg` | `WhatsApp_Image_2026-04-27_at_6_32_56_PM__1_.jpeg` | *Reserve / favicon source* | Single leaf, clean composition |

### Pre-launch image task: optimize them

WhatsApp JPEGs are 200–400 KB each. Before deploying, run them through an optimizer so the homepage isn't pushing 3 MB of imagery.

```bash
# From inside the project root, after copying images to public/assets/
brew install imagemagick   # macOS  (or apt-get install imagemagick on Linux)

cd public/assets
for f in *.jpg; do
  magick "$f" -strip -resize '2000x2000>' -quality 82 "$f"
done
```

This drops each file by ~60% with no visible quality loss. You can also generate WebP versions for additional savings (`magick "$f" -quality 80 "${f%.jpg}.webp"`) but JPEG alone is fine for v1.

### Open Graph image
Create a 1200×630 social-share image from `farm-tree-3.jpg` with the Trinova logo overlaid. Save as `public/og-image.jpg`. Used by `metadata.openGraph` in `layout.tsx` (see §3.4).

### Favicon
Use `leaf.jpg` (cropped to a square) as the source. Generate the favicon set at [realfavicongenerator.net](https://realfavicongenerator.net) — drop the resulting files into `app/` (Next.js auto-handles `app/icon.png`, `app/apple-icon.png`, `app/favicon.ico`).

---

## 2. Repository preparation

### 2.1 Pull the latest of the existing repo
```bash
git clone <your-trinova-overseas-repo-url>
cd trinova-overseas
git checkout -b feature/launch-site
npm install
```

### 2.2 Move the assets in
```bash
mkdir -p public/assets
# Copy from wherever you saved the prototype
cp /path/to/trinova-site/assets/*.jpg public/assets/
```

After copying, `public/assets/` should contain all 10 jpg files listed in the table above.

### 2.3 Verify the dev server still runs
```bash
npm run dev
# Open http://localhost:3000 — should still show the "Coming soon" placeholder
```

If this works, you're ready to port the prototype.

---

## 3. Port the prototype into Next.js

There are two viable approaches. **Pick one — I recommend Approach A for speed.**

### Approach A: One client component (fastest, ~1 hour)

Treat the whole page as a single interactive client component. Lowest friction, ships today.

#### 3.1 Move CSS into `app/globals.css`

Open `trinova-site/index.html`, copy everything **inside** the `<style>...</style>` block, and **replace** the contents of `app/globals.css` with it. Add this at the very top of `globals.css`:

```css
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;1,9..144,300;1,9..144,400&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@300;400;500&display=swap');
```

(Replaces the `<link>` tags that were in the HTML `<head>`.)

#### 3.2 Replace `app/page.tsx`

Copy everything **inside** the `<body>...</body>` of `index.html` (i.e. the markup from `<nav>` through `</footer>`, plus the closing `<script>` block) into a new client component.

```tsx
// app/page.tsx
import LandingPage from "./landing-page";

export default function Page() {
  return <LandingPage />;
}
```

Then create `app/landing-page.tsx`:

```tsx
"use client";

import { useEffect } from "react";

export default function LandingPage() {
  useEffect(() => {
    // ----- Paste the full <script> contents from index.html here -----
    // (Everything between the <script> and </script> tags)
    // ----------------------------------------------------------------
  }, []);

  return (
    <>
      {/* Paste the full <body> markup here, with these find-and-replace fixes: */}
      {/* 1. class= → className=                                                 */}
      {/* 2. for= → htmlFor= (none in our markup, but watch for it)              */}
      {/* 3. <br> → <br />                                                       */}
      {/* 4. Self-close all <input>, <img>, <meta>, <link>, <hr> tags            */}
      {/* 5. Inline event handlers (onclick="...") → onClick={() => ...}         */}
      {/*    — but our prototype has none of these in markup, all in <script>    */}
    </>
  );
}
```

#### 3.3 Find-and-replace pass on the pasted JSX

Run these regex replacements inside `landing-page.tsx`:

| Find | Replace |
|---|---|
| `class=` | `className=` |
| `<br>` | `<br />` |
| `<svg ... fill="none">` | (already valid, no change needed) |
| `&amp;` | `&amp;` (keep — it's already escaped HTML, JSX accepts it) |

#### 3.4 Update `app/layout.tsx` metadata

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Trinova Overseas — Premium Indian G-9 Bananas · Farm to Port",
  description:
    "Direct Indian exporter of premium Cavendish G-9 bananas. From the Nimar belt of Madhya Pradesh to international markets. FSSAI & APEDA certified.",
  keywords: [
    "G-9 bananas",
    "Cavendish bananas India",
    "banana exporter India",
    "Mundra port banana export",
    "Nimar belt bananas",
    "Trinova Overseas",
  ],
  openGraph: {
    title: "Trinova Overseas — Premium Indian G-9 Bananas",
    description: "Farm to port. Direct from the Nimar belt of Madhya Pradesh.",
    url: "https://trinovaoverseas.com",
    siteName: "Trinova Overseas",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Trinova Overseas — Premium Indian G-9 Bananas",
    description: "Farm to port. Direct from India.",
    images: ["/og-image.jpg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

#### 3.5 Test locally
```bash
npm run dev
```
Open `http://localhost:3000`. Walk through the checklist in §5.

---

### Approach B: Componentized (better long-term, ~4 hours)

If you want to maintain this properly and add a blog or product pages later, split into proper components. **Skip for v1, do this on a follow-up branch.**

```
app/
  page.tsx                      → Server component, composes sections
  layout.tsx                    → Metadata
  globals.css                   → Tokens + base styles only
components/
  Nav.tsx                       (client — has scroll listener)
  Hero.tsx                      (client — has fade-in on mount)
  Metrics.tsx                   (client — counters need IntersectionObserver)
  Farm.tsx                      (server — pure markup)
  Specs.tsx                     (server)
  Process.tsx                   (server)
  Map.tsx                       (client — SVG + plane animation)
  WhyUs.tsx                     (server)
  CTA.tsx                       (server)
  Footer.tsx                    (server)
hooks/
  useReveal.ts                  (IntersectionObserver-based reveal)
  useCounter.ts                 (animated number counter)
styles/
  tokens.css                    (CSS variables)
  components/                   (one CSS module per component)
```

Switch `<img src="/assets/...">` to Next's `<Image>` component for automatic optimization:

```tsx
import Image from "next/image";
<Image src="/assets/farm-tree-1.jpg" alt="..." width={800} height={1000} />
```

---

## 4. Necessary code adjustments

A few things in the prototype need slight tweaks for Next.js production.

### 4.1 Replace `<img src="assets/...">` with `<img src="/assets/...">`
Add the leading slash. The prototype uses relative paths (`assets/farm-tree-1.jpg`); Next.js serves `public/` at the site root, so paths must start with `/`.

Find: `src="assets/`
Replace: `src="/assets/`

### 4.2 Real contact details
Open `landing-page.tsx` and verify:
- **Email**: `ysbhatia@trinovaoverseas.com` — confirm this mailbox exists; if not yet, use `ysbhatia@simranfinechem.com` (from the older deck) until DNS for trinovaoverseas.com is set up
- **Phone**: `+91 84351 45000` — confirmed from both PDFs
- **WhatsApp**: not currently linked. To add a WhatsApp click-to-chat button, replace the secondary CTA with:
  ```tsx
  <a href="https://wa.me/917225004846?text=Hello%20Trinova%2C%20I'm%20interested%20in%20your%20G-9%20bananas." className="btn-secondary">
    WhatsApp +91 72250 04846
  </a>
  ```

### 4.3 Confirm the live counter numbers are realistic
The prototype seeds `2,847,500 kg` harvested and `1,962,400 kg` exported. These need to either:
- **(a)** Be replaced with real internal numbers from your operations team, or
- **(b)** Be relabeled honestly: change the metric label from "Produce Harvested · 2026" to "Annual capacity (target)" so it reads as ambition, not claim.

Find this in `landing-page.tsx`:
```jsx
<div class="metric-label">Produce Harvested · 2026</div>
```
and decide which label is accurate before going live. Same for the second metric.

---

## 5. Pre-deploy QA checklist

Run through this on `localhost:3000` after the port:

**Visual**
- [ ] Hero loads with three banana photos in the collage (large oval, circle, small accent) — none broken
- [ ] All section images render (Farm × 2, Specs × 1)
- [ ] Fonts load (Fraunces serif for headlines, Inter for body, JetBrains Mono for labels) — no Times New Roman fallback
- [ ] Beige background, sage green accents, gold underline on the word "bananas"

**Interaction**
- [ ] Scroll through page once — every section reveals smoothly with stagger
- [ ] Counters in the metrics strip animate from 0 to target when they enter the viewport
- [ ] After landing, the two "LIVE" metrics keep ticking up every ~2.4 seconds
- [ ] Map plane flies along a curved dashed line from Mundra, auto-advancing through destinations
- [ ] Hovering a port pin pauses the auto-cycle and snaps the plane to that route
- [ ] Country pills below the map highlight when their corresponding port is active
- [ ] Info strip at top of map updates: city name + transit time

**Responsive**
- [ ] Test at 1440px, 1024px, 768px, 414px — Chrome DevTools device toolbar
- [ ] Mobile: hero stacks vertically with image on top
- [ ] Mobile: map info collapses to 2-column grid
- [ ] Mobile: nav links hide except the "Enquire" CTA

**Functional**
- [ ] "Request a quote" CTA scrolls to the contact section
- [ ] "Email Trade Desk" opens the user's mail client with `mailto:ysbhatia@trinovaoverseas.com`
- [ ] Phone link opens dialer on mobile

**Performance** (Lighthouse, run in incognito)
- [ ] Performance > 90
- [ ] Accessibility > 90
- [ ] If Performance < 90, the culprit is almost certainly unoptimized images — see §1 optimization step

---

## 6. Recommended additions before launch (optional but worth it)

These weren't in the prototype but would strengthen the site:

### 6.1 Use `packhouse.jpg` somewhere
The packhouse photo (red crates with green hands) is the only authentic "process" image and currently isn't used. Add it as a hero-style banner image inside the Process section — between the section title and the 9 cards:

```tsx
<div className="process-hero-img">
  <img src="/assets/packhouse.jpg" alt="Hand-sorting at the packhouse" />
</div>
```

with CSS:
```css
.process-hero-img {
  max-width: 1280px; margin: 0 auto 4rem;
  height: 360px; overflow: hidden; border-radius: 8px;
}
.process-hero-img img { width: 100%; height: 100%; object-fit: cover; }
```

### 6.2 Add a contact form
Currently the contact section is just two CTAs. A real form would convert better. Suggested fields based on the PDF's "What to include in your first enquiry" list:
- Company name (required)
- Country (required)
- Destination port (required)
- Required volume / month (dropdown: 1 / 2–5 / 5–10 / 10+ containers)
- Carton size preference (5 / 7 / 13.5 / 18 kg)
- Target ETA (date picker, optional)
- Email (required)
- Notes (textarea)

Submit via [Formspree](https://formspree.io) (no backend needed) or a Next.js API route + Resend for branded emails.

### 6.3 Privacy & terms pages
Even a simple one-pager for `/privacy` and `/terms`. Required for some payment/B2B platforms and for GDPR if you'll have EU traffic (Rotterdam is on the destination list).

### 6.4 Sitemap & robots.txt
Drop these in `app/`:

```ts
// app/sitemap.ts
export default function sitemap() {
  return [
    { url: "https://trinovaoverseas.com", lastModified: new Date() },
  ];
}

// app/robots.ts
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: "https://trinovaoverseas.com/sitemap.xml",
  };
}
```

### 6.5 Analytics
Add Vercel Analytics (free, one line) or Plausible:
```bash
npm i @vercel/analytics
```
```tsx
// app/layout.tsx
import { Analytics } from "@vercel/analytics/react";
// ...inside <body>:
<Analytics />
```

---

## 7. Deployment

### 7.1 Push to GitHub
```bash
git add .
git commit -m "Launch landing page"
git push origin feature/launch-site
```
Open a PR, review the build output, merge to `main`.

### 7.2 Connect Vercel
1. Go to [vercel.com/new](https://vercel.com/new)
2. Import the `trinova-overseas` repo
3. Vercel auto-detects Next.js — accept defaults
4. Click Deploy → first deploy takes ~90 seconds

### 7.3 Add the custom domain
1. In the Vercel project → Settings → Domains
2. Add `trinovaoverseas.com` and `www.trinovaoverseas.com`
3. Vercel shows the DNS records to add at your registrar (typically GoDaddy, Namecheap, or Google Domains)
4. Update DNS — propagation takes 10 minutes to a few hours
5. Vercel auto-issues a Let's Encrypt SSL cert once DNS resolves

### 7.4 Email DNS for `ysbhatia@trinovaoverseas.com`
Separate from website DNS. Set up:
- **MX records** pointing to your email host (Google Workspace, Zoho Mail, or Microsoft 365)
- **SPF**, **DKIM**, **DMARC** records to keep emails out of spam
- This isn't blocking the website launch but should be done before publishing the email anywhere

---

## 8. Post-launch

### Week 1
- Submit `https://trinovaoverseas.com` to [Google Search Console](https://search.google.com/search-console)
- Verify domain ownership via DNS TXT record
- Submit the sitemap

### Week 2–4
- Add real harvest/export numbers to the live counters (replace seeded values)
- Swap `og-image.jpg` for a properly designed share card if the auto-generated one looks bad
- Add 3–5 testimonials or buyer logos to the "Why Us" section once you have permission

### Future iterations
- **Photo gallery page** at `/gallery` — surface the unused photos (`farm-tree-3`, `farm-tree-4`, `leaf`)
- **Blog** at `/journal` — harvest reports, market commentary, container schedules; great for SEO
- **Buyer portal** — login, order history, document download (Bill of Lading, Phyto, etc.)

---

## 9. Quick-reference: file map after the port

```
trinova-overseas/
├── app/
│   ├── page.tsx                ← imports LandingPage
│   ├── landing-page.tsx        ← "use client" — main component
│   ├── layout.tsx              ← metadata + html shell
│   ├── globals.css             ← all the styles
│   ├── icon.png                ← favicon (from leaf.jpg)
│   ├── apple-icon.png          ← (from leaf.jpg)
│   ├── sitemap.ts              ← optional
│   └── robots.ts               ← optional
├── public/
│   ├── og-image.jpg            ← 1200×630 social card
│   └── assets/
│       ├── hero-bunch.jpg
│       ├── farm-tree-1.jpg     ← hero primary
│       ├── farm-tree-2.jpg     ← farm primary
│       ├── farm-tree-3.jpg     ← reserve
│       ├── farm-tree-4.jpg     ← reserve
│       ├── product-detail.jpg  ← specs section
│       ├── plantation-wide.jpg ← farm inset
│       ├── packhouse.jpg       ← process section (if added per §6.1)
│       ├── canopy.jpg          ← hero accent
│       └── leaf.jpg            ← reserve / favicon source
├── package.json
├── next.config.ts
└── tsconfig.json
```

---

## 10. Estimated time to launch

| Step | Time |
|---|---|
| Image optimization (§1) | 15 min |
| Repo prep (§2) | 15 min |
| Port to Next.js — Approach A (§3) | 60–90 min |
| Pre-launch QA (§5) | 30 min |
| Vercel deploy + DNS (§7) | 30 min + DNS propagation wait |
| **Total active work** | **~3 hours** |

Site can be live the same day.

---

## 11. Things that need a decision from you before launch

Don't deploy without resolving these:

1. **Are the seeded counter numbers (2.8M kg / 1.9M kg) real or aspirational?** Either get the real figures from operations, or relabel them as "annual capacity" — don't ship implied claims.
2. **Is `ysbhatia@trinovaoverseas.com` a working mailbox?** If not, fall back to the Simran Finechem email or set up the new mailbox first.
3. **Is the Indore / Madhya Pradesh / India 452 001 address okay to display in the footer?** PDF lists it as HQ — confirm it's the public address you want crawled by search engines.
4. **Do you want WhatsApp click-to-chat as a primary CTA?** The buyers in your target markets (UAE, Saudi, Qatar, Kuwait) heavily prefer WhatsApp over email. Strong recommendation: add it.
5. **Trademark / company registration** — confirm "Trinova Overseas" is registered as a business name and the domain is registered to the right entity, not personally.

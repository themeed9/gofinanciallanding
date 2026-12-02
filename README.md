# GOfinancial landing page

Static landing page for GOfinancial, an expense tracker. No framework and no build step: plain HTML, CSS and vanilla JS. Deploys to Vercel as-is.

```
index.html        page (FAQ JSON-LD included)
privacy.html      privacy page (draft, needs legal review)
terms.html        terms page (placeholder, needs review)
css/styles.css    all styles, light + dark theme
js/main.js        all motion and interactions
assets/           fonts (Inter, self-hosted), logo, carousel photos, share image
vercel.json       clean URLs, cache + security headers
```

## Run locally
```bash
python3 -m http.server 4173   # then open http://localhost:4173
```

## Deploy on Vercel
1. Vercel dashboard → **Add New… → Project** → import this repo.
2. Framework preset: **Other**. Leave build command and output directory empty (the repo root is served).
3. Deploy. Every push to `main` redeploys.

## Before launch (open items)
- **Links** — the web app button points to `https://themeed9.github.io/GOfinancialBuild/` (the Expo web build of the current app, in `index.html`) and the Android button to the newest test build, `releases/latest/download/GOfinancial-test.apk` on `themeed9/GOfinancialBuild` (set in `js/main.js`, `LINKS.apk`). The WhatsApp group link, `LINKS.whatsapp`, is still empty and shows a "not live yet" message until you add it.
- **Share image URL** — set `og:image` in `index.html` to the full URL (`https://<your-domain>/assets/og.jpg`) and add a `canonical` link once the domain is known.
- **Analytics** — cookie-free, off until a code is set. GoatCounter (free): put your site code in `<meta name="analytics-goatcounter" content="">` in `index.html` (the `CODE` in `CODE.goatcounter.com`). Plausible (paid) still works through `<meta name="analytics-domain">`. Visits are counted automatically; events: `cta_web_click`, `cta_android_click`, `cta_whatsapp_click`, `faq_open`, `scroll_75`, `demo_add_expense` (shown in GoatCounter with readable titles).
- **Privacy and Terms** — drafts; have them reviewed (NDPA, Google Play data safety).
- **Typo in design** — the second onboarding photo card reads "money goeos" (baked into the image `assets/carousel-2.webp`).
- **Google Play (Jan 2027)** — swap the Android button for the Play badge and update the "Is it on the Play Store?" answer in both the FAQ markup and the JSON-LD.

## Motion and interactions
Split-text headline reveals, staggered hero phones with pointer + scroll parallax, an interactive home screen (tap **Add expense**), self-drawing charts, count-up numbers, heatmap and bar animations, spotlight + tilt bento cards, a scroll-speed-reactive marquee, scroll-linked 3D tour phones, a typing budget screen, a working dark-mode switch, language/currency pills that change the hero phone, magnetic buttons, an animated FAQ, a growing final CTA, a scroll progress bar and an auto-hiding nav. All motion respects `prefers-reduced-motion`.

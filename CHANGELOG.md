# Changelog

## Napoala legal texts (2026-12-30)
- Privacy policy at `/apps/nap-schedule/privacy/` in EN/DE/TR: Apple Health section, what export and backup files contain, the chosen Plus option in the opt-in statistics, and naps that stay in Apple Health and the calendar after deletion.
- Terms at `/apps/nap-schedule/terms/` in EN/DE/TR: alarms and reminders section.

## Planly 2.1.0 (2026-12-25)
- New Hazel app icon and mascot, the eight new store screenshots in EN/TR/DE, texts and FAQ from the 2.1.0 store listing, localized names in TR and DE.
- Image addresses carry a version (`?v=`), so a replaced picture shows at once instead of the browser's cached old one.
- Oak demo follows the app's six stages, up to the treehouse at 100 days.
- Privacy policy and terms: the "Share usage data" switch, and five sentences that contradicted how the app handles data corrected.

## Napoala: Power Nap Timer (2026-12-25)
- KoalaNap is now Napoala: name, texts and FAQ from the store listing and the seven store screenshots in EN/DE/TR.
- Privacy policy and terms at `/apps/nap-schedule/{privacy|terms}/`: Napoala Plus with a lifetime purchase, adding naps to the calendar, and what the opt-in statistics contain.
- House number added to the imprint and the privacy policies.

## Planly privacy policy (2026-12-25)
- `/apps/planner/privacy/` in EN/DE/TR: usage events go to Mixpanel (EU) from version 2.1.0 and to TelemetryDeck up to 2.0.0; template text about registration, marketing and device IDs removed.

## Planly: Cute Daily Planner (2026-12-23)
- New name, Hazel app icon, purple theme colours, feature cards, FAQ and "What is" text in EN/DE/TR, from the App Store text.
- Google Play badge is active: the listing is live.

## CV on request, equal project cards (2026-12-22)
- The CV PDF is no longer published. "Request CV" opens a prefilled email; the file is kept in the git-ignored `private/` folder.
- All project cards have the same height.
- The job at Dunkin' Donuts ended in 10/2026.

## Legal URLs and language menu (2026-12-22)
- App legal pages live at the URLs the stores link to: `/apps/{glp1-tracker|water-tracker|planner|pdf-converter|bubble-level}/{privacy|terms}/` (English), `/de/apps/…` and `/tr/apps/…`. The short-lived `/{lang}/projects/{id}/{privacy|terms}/` URLs redirect there.
- The language links are now one button that opens a menu, on every page and also in the mobile header.

## Pandi: GLP-1 Tracker App (2026-12-22)
- Landing page, project card, screenshots and legal pages for Pandi in EN/DE/TR, from its App Store text. German and Turkish legal translations are REVIEW REQUIRED.
- Privacy policy describes what the app really does: health data stays on the device, Mixpanel only after opt-in, RevenueCat for purchases.
- An app with an empty `links.appStore` shows a "Coming soon" App Store badge.
- Imprint and site privacy policy: address filled in, placeholders removed; house number still missing.

## Phase 6 — Performance and GDPR (2026-12-19)
- Inter is self-hosted (WOFF2, latin + latin-ext); nothing loads from Google or any other third party.
- Images are generated as AVIF + WebP at two sizes (about 9 MB of originals → 0.9 MB of variants) and lazy-loaded with explicit dimensions.
- framer-motion loads its animation engine lazily; main JS bundle 119 → 76 kB gzipped. Each page preloads its language file.
- Removed the blur behind glass cards and buttons (invisible on a flat background, very slow on phones).
- Lighthouse (mobile, local): Performance 95–98 on home and app pages, 100 on legal pages; Accessibility, Best Practices and SEO 100.
- Colour contrast fixed to WCAG AA with darker text shades of each brand colour.
- New Impressum (`/{lang}/imprint/`) and website privacy policy (`/{lang}/privacy/`): REVIEW REQUIRED, not legal advice; address and VAT ID still TODO.

## Phase 5 — Structured data, llms.txt, answer-first copy (2026-12-19)
- JSON-LD `@graph` on every page: Person/WebSite/ProfilePage on home, MobileApplication + FAQPage + BreadcrumbList on app pages, WebPage + BreadcrumbList on projects and legal pages. The build checks it parses and only marks up visible text.
- `/llms.txt` (llmstxt.org format, links in all three languages) and `/llms-full.txt` (plain-text English content).
- Each app page opens with a 40–60-word "What is {App}?" paragraph; the home hero starts with a factual bio sentence.
- FAQ answers and experience details are now in the static HTML (they were only rendered when expanded).
- "Last updated" dates (from git) on app and legal pages, also as `dateModified`.

## Phase 4 — Technical SEO (2026-12-19)
- Every page has a unique title (≤ 60 chars) and meta description (≤ 155), canonical, Open Graph (incl. 1200×630 image, locale and alternates), Twitter card and theme-color. The build fails if a limit is broken.
- OG images, `favicon.ico` and manifest icons are generated at build time (`scripts/assets.mjs`, sharp).
- `robots.txt` allows all crawlers, AI crawlers named explicitly; `sitemap.xml` lists all 39 pages with hreflang alternates and lastmod from git.
- iOS Smart App Banner on app pages with an App Store id.
- Breadcrumbs on the projects, app and legal pages.

## Phase 3 — English, German, Turkish (2026-12-19)
- All copy moved to `src/content/{en,de,tr}.json` and `src/content/legal/{lang}/`; components hold no hard-coded text. Each page loads only its own language.
- Every page exists under `/en/`, `/de/` and `/tr/` with correct `<html lang>`, self-canonical and hreflang alternates (+ `x-default` → English).
- Language switcher (header, mobile menu, footers, legal pages) keeps you on the same page and remembers the choice; `/` sends you to that language, otherwise `/en/`. No IP or browser-language redirects.
- German and Turkish legal pages are marked REVIEW REQUIRED in the source and show a note that the English version prevails.

## Phase 2 — Static rendering and real URLs (2026-12-19)
- Every page ships full HTML: `npm run build` prerenders `/en/`, `/en/projects/`, and each released app at `/en/projects/{slug}/`, then hydrates React on the client.
- Legal pages moved to `/en/projects/{slug}/{privacy|terms}/`; WaterSync's slug is now `water-sync`.
- Old URLs redirect: `/?app={slug}` → app page, `/apps/{slug}/{privacy|terms}/index.html` → new legal URL (canonical + meta refresh + JS). `/` redirects to `/en/`.
- Custom `404.html` with links home and to projects.
- `npm run deploy` now builds before publishing.

## Phase 1 — Critical fixes (2026-12-19)
- Contact form sends through Web3Forms (`VITE_WEB3FORMS_KEY`), with a honeypot and real success/error states. Without a key it shows a mailto link instead of a form.
- Home Contact section shows the email address and the contact form.
- WaterSync is marked "Coming soon": its card is not clickable and `?app=water-tracker` falls back to home. Its legal pages stay online.
- Home header: hamburger menu below 768 px, full name no longer truncated, visible focus rings.
- Sections no longer start at `opacity: 0`; motion follows `prefers-reduced-motion`.
- `public/CNAME` added so deploys keep `ergunsu.com`.

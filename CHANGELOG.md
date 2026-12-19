# Changelog

## Phase 1 — Critical fixes (2026-12-19)
- Contact form sends through Web3Forms (`VITE_WEB3FORMS_KEY`), with a honeypot and real success/error states. Without a key it shows a mailto link instead of a form.
- Home Contact section shows the email address and the contact form.
- WaterSync is marked "Coming soon": its card is not clickable and `?app=water-tracker` falls back to home. Its legal pages stay online.
- Home header: hamburger menu below 768 px, full name no longer truncated, visible focus rings.
- Sections no longer start at `opacity: 0`; motion follows `prefers-reduced-motion`.
- `public/CNAME` added so deploys keep `ergunsu.com`.

# ergunsu.com

Portfolio of Turan Hürkan Ergünsu and the landing pages of his apps. Vite, React, TypeScript and Tailwind, prerendered to static HTML in English, Turkish and German.

```bash
npm install
npm run dev        # dev server; open /en/ (the language redirect at / exists only in the build)
npm run build      # images, type check, prerender and checks, into dist/
npm run deploy     # build, then publish dist/ to GitHub Pages
```

## Where things are

| What | Where |
| --- | --- |
| Texts, one file per language | `src/content/{en,tr,de}.json` |
| Email, X, GitHub and other profile links | `src/config/site.ts` |
| Store links per app | `src/config/apps.ts` |
| Colours per app / all other design tokens | `src/theme/tokens.ts` / `src/theme/tokens.css` |
| Privacy policies, terms, imprint | `src/content/legal/{lang}/{app or site}/` |
| Contact form key | `VITE_WEB3FORMS_KEY` in `.env.production.local`; without it the form is hidden |

## Images

Put the original in `src/images/`; the build makes the AVIF and WebP sizes. A missing file shows a placeholder.

| Image | File |
| --- | --- |
| App icon (square) | `src/images/icons/{app}.png` |
| Mascot (square, transparent) | `src/images/mascots/{app}.png` |
| Screenshot n | `src/images/screenshots/{app}/{n}.png` |
| Screenshot n for one language | `src/images/screenshots/{app}/{lang}/{n}.png` |

Set `rawScreens: true` in `src/config/apps.ts` for bare phone screens (the page draws a phone frame), leave it out for finished store images. The number of screenshots is the number of `screenshotLabels` in the content files.

## Do not change

`/apps/{app}/privacy/` and `/apps/{app}/terms/` are linked from the App Store, Google Play and the apps.

# Y'all Pass

[![Netlify Status](https://api.netlify.com/api/v1/badges/bb6dfbb5-dbdd-4ed5-a719-4159f765d3a0/deploy-status)](https://app.netlify.com/projects/yallpass/deploys)

For a new session or a project handoff, start with the [project handoff](docs/HANDOFF.md).

A mobile-first, independent North Carolina learner permit study game. The entire application runs in the browser and stores progress on the learner’s device. No accounts, database, backend, analytics, or external runtime dependencies are required.

The dashboard photo is [Woman in a black leather jacket driving a car](https://www.pexels.com/photo/woman-in-a-black-leather-jacket-driving-a-car-6954249/) by cottonbro studio, used under the [Pexels license](https://www.pexels.com/license/). A local copy is included in `public/hero-driver.jpg`.

## Run locally

Use Node.js 24 or newer.

```sh
npm run dev
```

Open http://localhost:4173. The development server builds the site once at startup. Restart it after editing source files.

```sh
npm test
npm run build
```

The build writes a deployable static site to `dist/`. Node’s built-in TypeScript stripping removes type annotations during the build. The build does not perform type checking. With a TypeScript compiler installed, run `tsc -p tsconfig.json` for strict checking.

GitHub Actions runs `npm test` and the strict `tsc` check on every push and pull request, on Node 22.18 and 24 (see `.github/workflows/ci.yml`). Without a local compiler, `npx --package typescript@7.1.2 tsc -p tsconfig.json` runs the same check.

## Deploy

### Netlify

Connect the repository to Netlify. The included `netlify.toml` sets the build command to `npm run build`, the publish directory to `dist`, and Node to version 24.

### Cloudflare Pages

Create a Pages project from the repository. Set the build command to `npm run build`, the build output directory to `dist`, and the `NODE_VERSION` environment variable to `24`. No server functions or storage bindings are needed.

You can also upload the contents of `dist/` to a static hosting service after building locally.

## Study experience

- **Daily drive** prioritizes due reviews, then introduces unseen questions, up to ten per round.
- **Sign sprint** emphasizes naming handbook signs, with meaning questions mixed in. Shape and color practice is available separately under **Sign details**.
- **Sign flashcards** lets learners recall each sign’s name and meaning before revealing the answer. Choose all signs, due reviews, or missed signs. Again, Hard, Good, and Easy ratings save immediately and share the sign-name quiz schedule. Keyboard users can press 1–4 after revealing a card.
- Flashcard ratings count toward study activity and XP. Quiz accuracy uses scored quiz answers only.
- **Practice exam** presents 25 knowledge questions and 10 sign questions, with explanations after completion. This is a study format, and the results do not represent an official DMV score.
- **Topic practice** and **free practice** allow additional rounds. Correct early practice preserves the existing review date.
- **Progress** includes XP, accuracy, activity, streaks, topic mastery, levels, and unlockable badges.

The default bank contains 236 review cards with three wordings each. Related cards and repeated sign images are separated within a round where possible. Each card’s wording rotates on subsequent reviews while its schedule stays attached to the same ID.

After answering, select **Next question** to continue. Review timing is optional and defaults to Good. Choose Hard or Easy to adjust the next review interval.

### Review scheduling

The scheduler uses learning steps followed by adaptive, ease-based intervals. A missed answer is due again after one minute. A first good answer is due after ten minutes, and subsequent successful reviews graduate to day-based intervals. Hard and easy ratings adjust the interval. A question counts as mastered when its scheduled interval reaches seven days. Daily drives select due questions first. Review dates use elapsed time, and streaks use the browser’s local calendar.

### Search and link previews

The build adds search engine content from `scripts/seo.mjs`. It fills in the home page's title, description, canonical URL, link preview tags (`public/og-image.jpg`) and structured data, and puts readable text inside `#app` that the app replaces when it loads. It also writes static study pages from the question bank (`/nc-road-signs/`, `/nc-permit-test-faq/` and `/topics/<topic>/`), plus `robots.txt` and `sitemap.xml`.

Canonical URLs and the sitemap use `SITE_URL` if set, then Netlify's `URL` (the site's main address, including a custom domain), then `https://yallpass.netlify.app`. After deploying, submit `/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

### Install and offline use

The site is an installable web app. On Android, Chrome offers **Install app**. On iPhone, open the site in Safari and choose **Share › Add to Home Screen**. After the first visit, a service worker keeps every page, script, photo and sign image on the device, so the app works with no connection. Links to NCDMV and state law pages still need a connection.

The build generates `dist/sw.js` from `public/sw.js`, listing every file in `dist/` and naming the cache after a hash of their contents. Each deploy therefore installs a fresh cache, and installed copies pick up the new version on the next launch after the update downloads. Service workers only run on HTTPS or localhost. The app icons in `public/icons/` were rendered from `public/favicon.svg`.

### Local data

Progress is stored in browser localStorage under `carolina-drive-lab-v1`, the original app’s key, so existing learners keep their progress. Settings provides JSON export, import, and a confirmed reset. Data belongs to the current browser and site origin. Clearing browser data, private browsing, or switching devices can remove or separate progress. Export a backup before moving devices. If storage is unavailable, the app displays a warning and keeps progress in memory for the current session.

## Content and sources

The question bank in `src/bank.ts`, `src/scenarios.ts`, `src/variants.ts`, and `src/coverage.ts` contains original practice questions with printed handbook page references. Sign illustrations are cropped from the official handbook. The current source copy is marked **Revised December 2026** on its final page. The PDF has 108 pages. Printed page numbers are two less than PDF page numbers for the referenced material.

- [North Carolina Driver Handbook](https://www.ncdot.gov/dmv/license-id/driver-licenses/new-drivers/Documents/nc-driver-handbook.pdf)
- [NCDMV driver license tests](https://www.ncdot.gov/dmv/license-id/driver-licenses/new-drivers/Pages/driver-license-tests.aspx)
- [NCDMV teen driver requirements](https://www.ncdot.gov/dmv/license-id/driver-licenses/new-drivers/Pages/teen-drivers.aspx)
- [NC Session Law 2026-46](https://www.ncleg.gov/EnactedLegislation/SessionLaws/HTML/2025-2026/SL2026-46.html)
- [NCDMV sample test page](https://www.ncdot.gov/dmv/license-id/driver-licenses/new-drivers/Pages/test.aspx)

The retrieved handbook’s SHA-256 was `d41d0f215b83037522771640754e57e929efbf7be596b8b98fed611e3729d796`. The sample test page did not expose question text in the retrieved page content, so no claim is made that these are official sample questions.

The [question reference ledger](docs/question-audit.md) lists every card, its wording variants, choices, explanation and source links. Regenerate it with `npm run audit:content`. The December 2026 review reconciled the statewide 25 mph rule with the centerline wording in Session Law 2026-46 and added the NCDMV notice that the Driving Eligibility Certificate requirement ended October 1, 2026. It also clarified school-bus stops, Move Over rules, roundabout lanes, and the conditional bicycle and moped passing exception.

North Carolina laws and handbook editions can change. Before publishing an update, compare the current handbook with the question explanations, numeric limits, sign images, and page links. Keep existing question IDs stable to preserve learner schedules. The bank generates non-sign IDs from their position within each category, so append new rows after existing rows. Update source references and tests when changing content.

This is an independent study aid. It has no NCDMV affiliation or endorsement.

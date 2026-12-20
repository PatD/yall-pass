# Y'all Pass project handoff

## Start here

Y'all Pass is an independent, mobile first study game for the North Carolina learner permit written knowledge and traffic signs tests. The user wants accurate NC rules, clear language for teens, and a fun experience with spaced repetition. The app runs entirely in the browser and stores progress on the device. The intended hosting targets are free static hosting on Netlify or Cloudflare Pages.

Read this file and the [README](../README.md) when resuming. The current source and [question reference ledger](question-audit.md) are the authoritative records of implemented behavior and content. No unfinished feature request was left at the end of the last session.

## Run and publish

- Use Node.js 24 or newer. There are no runtime package dependencies.
- Run npm run dev from the project root and open http://localhost:4173. The server builds once at startup. Restart it after source or asset edits, or run npm run build to refresh the served dist directory.
- Run npm run build to create dist. Run npm test for the build and Node test suite. TypeScript strict checking is separate and requires an installed compiler with tsc -p tsconfig.json.
- Netlify uses netlify.toml. For Cloudflare Pages use npm run build, output dist, and NODE_VERSION 24. No database, functions or environment secrets are needed.
- dist is generated and ignored. The project is a Git repository at https://github.com/PatD/yall-pass with main as the default branch. It is deployed on Netlify as the yallpass site, and the README shows its deploy status badge.

## What is implemented

- Dashboard ("Hey there, future driver") with Sign flashcards as the primary action and first study topic. All seven study entries are shown together without pagination. The dashboard includes daily goals, XP, quiz accuracy and due reviews.
- Quick play offers daily drives, sign sprints, practice exams, Joyride (free practice), sign details and topic practice. Practice exams use 25 knowledge and 10 sign questions as a study format.
- Sign flashcards show the sign first, reveal its name and meaning, and ask for Again, Hard, Good or Easy. All signs, due reviews and missed signs are available. Ratings save immediately and share sign name schedules with quizzes. Keys 1 through 4 rate a revealed card.
- Quizzes show explanations and source links after answers, then a clear Next question button. Review timing is optional and defaults to Good. Progress includes streaks, XP, badges and topic mastery. Quiz accuracy excludes self rated flashcards. Earned badges are saved by title in profile.awards; when a badge is renamed, add the old title to RENAMED_AWARDS in src/core.ts so saves carry over.
- Review scheduling in src/core.ts uses a one minute retry after a miss, a ten minute first Good step, then day based intervals. Correct early practice preserves the due date. A seven day interval counts as mastered.
- The app is an installable PWA. public/manifest.webmanifest and public/icons/ handle install. public/sw.js is a template that scripts/build.mjs fills with every dist file and a content hash, so everything, including sign images, works offline and each deploy refreshes the cache. netlify.toml sets no-cache on sw.js and the manifest.
- SEO: scripts/seo.mjs generates the home page head tags and fallback text (index.html has SEO_HEAD and SEO_FALLBACK markers), static pages for road signs, a permit test FAQ and each topic, robots.txt and sitemap.xml. The base URL comes from SITE_URL, then Netlify URL, then https://yallpass.netlify.app. FAQ answers are hand-written from NCDMV pages, so update them when the law changes. tests/seo.test.mjs checks them.
- Local progress uses localStorage key carolina-drive-lab-v1. Settings supports JSON export, import and confirmed reset. Existing IDs and this key preserve learners' schedules. Storage is specific to browser and site origin.
- The dashboard hero is an animated mountains-to-the-sea road scene built from CSS and inline SVG (no photo): hazy Blue Ridge layers, longleaf pines and a spiral lighthouse on the coast. src/fx.ts provides decorative celebration effects: confetti on a canvas, floating XP, milestone toasts for badges, level ups and the daily goal, and count-ups on results. Every effect respects prefers-reduced-motion. Page entrance animations only run on navigation (render(true) adds the enter class to main), never on in-page updates.

## Where to change things

- src/app.ts renders the pages, handles clicks and manages browser storage and sessions. It uses plain TypeScript and HTML strings.
- public/styles.css contains responsive styles. The playful theme, animations and keyframes are in the section at the end of the file. index.html loads the app and holds the first visit welcome dialog. public/welcome.js shows that dialog until the learner acknowledges it, saved under localStorage key yallpass_welcome_acknowledged. public/signs contains the handbook sign images.
- src/core.ts contains types, scheduling, question selection, profile validation and streaks.
- src/flashcards.ts contains sign deck selection and flashcard grading. Flashcards reuse sign name question IDs.
- src/bank.ts contains base questions, sign names, meanings, visual descriptions and categories. src/variants.ts contains alternate wording for base questions. src/scenarios.ts contains scenario questions and related card IDs. src/coverage.ts adds targeted topics.
- src/references.ts supplies extra official links for selected questions. scripts/content-audit.mjs generates the ledger from the built bank using npm run audit:content.
- scripts/build.mjs strips TypeScript types with Node, copies public assets and writes the SEO pages. It does not type check. scripts/serve.mjs serves dist locally. Tests live in tests.

## Content and language decisions

- Use plain language for teens. Say “supervising driver,” “red light” and “green light.” Specify a turn arrow when the distinction matters.
- Ask about North Carolina law when describing a legal requirement. Use “What should you do?” for safety recommendations. Cite the handbook and applicable law in feedback.
- Prioritize sign names and meanings. Shape and color details are available separately and included in sign feedback because NCDMV also describes those as part of the signs test.
- The bank currently contains 292 cards, including 18 optional shape and color cards. The default study bank has 274 cards. It covers 51 handbook signs; signs added in December 2026 list their own wrong meanings in src/bank.ts so a similar sign is never offered as a wrong choice. Many cards rotate among three prompts while retaining one review ID.
- Keep existing IDs stable. Base question IDs depend on row position in each category, so append rows rather than inserting or reordering them. Scenario and coverage IDs use slugs.
- The source edition recorded in the README is the December 2026 NC Driver Handbook. Printed page numbers are two less than PDF page numbers for the referenced material. The ledger records prompts, choices, explanations and links.
- The prior review checked NCDMV guidance and state law for speed limits, school buses, Move Over, permit documents and passing exceptions. Recheck current official sources when changing legal facts. The NCDMV sample page did not expose question text during that review. Questions are original practice items.

## Resume checklist

1. Read the README and this handoff, then inspect the files relevant to the next request.
2. Preserve learner data and stable question IDs. Update source links and regenerate the ledger after content changes.
3. Run the appropriate build and checks when requested. Use the local browser for visual changes when useful.
4. If deploying, confirm the target and build settings. The live site is on Netlify (project yallpass).

The last recorded checks, on December 20, 2026, passed 21 tests and strict TypeScript checking.

# School newspaper, 10 branches
- `public/` the site, `lib/core.mjs` sign-in and access rules, `netlify/functions/api.mjs` the live entry point.
- `node make-users.mjs` makes the 10 branch users and the admin once: hashes in `lib/seed.mjs`, readable list in `passwords.csv` (never deployed).
- Local copy: `node dev.mjs`, then http://localhost:8099. Checks: `node test-api.mjs` against a fresh `dev.mjs`.
- Deploy: `npx netlify deploy --prod` with the repo folder as base. Data lives in Netlify Blobs, store `press`.
- Issue flow: draft, submitted (locked), returned with notes or approved. `ix/<branch>/<month>/<issue>` feeds the admin's month board. Deadline: the 10th of the month before the issue (February's is 10 January); later hand-ins are marked late, not blocked.
- Three stories and a photo page. Every story has an Arabic half and an English half. The two headlines and the photos are required (2, 1, 2 to 4 and 6 photos, `min` and `max` in `SEC`); text is optional. Photos are never cut. Steps open one after the other, with the Next button: `needs()` in `public/app.js`, checked again on submit by `full()` in `lib/core.mjs`.
- One page per section, no cover and no extras. Long text or many photos continue on more pages.
- Issue numbers follow the month: `FIRST` in `public/app.js` (number 4 is February 2027).
- School names, logos and colours: `public/brand.js` and `public/brand/`.
- Languages: `public/lang.js` (Arabic text is the key, English beside it). The fixed words of the newspaper follow the language of the site; the stories always show both languages.
- Word export of approved issues for the head office: `public/word.js` builds the .docx in the browser from the stored texts and photos.

## Cloudflare
The same site can run on Cloudflare Workers: `wrangler.json`, `cloudflare/worker.mjs` (one Durable Object keeps the data) and `public/_headers`.
`wrangler dev` runs it locally, `wrangler deploy` publishes it. `lib/seed.mjs` must be present. `/api/move` copies old data in and answers only while a `MOVE_KEY` of 32 characters or more is set.

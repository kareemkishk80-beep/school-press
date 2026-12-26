# School newspaper, 10 branches
- `public/` the site, `lib/core.mjs` sign-in and access rules, `netlify/functions/api.mjs` the live entry point.
- `node make-users.mjs` makes the 10 branch users and the admin once: hashes in `lib/seed.mjs`, readable list in `passwords.csv` (never deployed).
- Local copy: `node dev.mjs`, then http://localhost:8099. Checks: `node test-api.mjs` against a fresh `dev.mjs`.
- Deploy: `npx netlify deploy --prod` with the repo folder as base. Data lives in Netlify Blobs, store `press`.
- Issue flow: draft, submitted (locked), returned with notes or approved. `ix/<branch>/<month>/<issue>` feeds the admin's month board. Deadline: the 10th of the issue's month; later hand-ins are marked late, not blocked.
- Editorial guidelines (sections, word and photo limits): `SEC` in `public/app.js`, checked again on submit by `SEC` in `lib/core.mjs`. Change both.
- The newspaper is exactly those four pages: no cover, no extras. Every page carries the school and the month in its footer.
- School names, logos and colours: `public/brand.js` and `public/brand/`.
- Languages: `public/lang.js` (Arabic text is the key, English beside it) for the site. Every newspaper carries both: Arabic on the right, English on the left.

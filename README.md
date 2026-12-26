# Prepago

Study workspace for Moroccan CPGE students: subjects and chapters, tasks, calendar, focus sessions, progress, a colle simulator, timed past papers (Mode Épreuve), CNC past papers and a TIPE space.

- **Site:** https://www.prepago.site
- **Backend:** Supabase (auth, database, storage, one Edge Function)

## What is in this repository

| Path | What it is |
| --- | --- |
| `dist/` | The site itself: plain HTML, CSS and JavaScript, no build step. What is in `dist/` is what gets served. |
| `dist/cours/` | Course files: one HTML file per chapter, opened from Matières by `dist/course.js`, and the English PDF worksheets. |
| `supabase/migrations/` | Every database migration, in order. |
| `supabase/functions/prepago-ai-tutor/` | Source of the AI tutor Edge Function. |
| `tests/qa/` | Local checks that run the site against a stand-in backend. |
| `tests/*.sql` | Database tests (run inside a transaction that is rolled back). |
| `dist/plans-config.js` | Plan limits for Colle and Épreuve (free, organizer, AI+), in one place. |
| `tools/publish.sh` | Publishes `dist/` by hand. |
| `RESCUE.md` | How this copy was recovered from production on 7 October 2026. |
| `AUDIT.md`, `CNC-LIBRARY.md`, `db/` | Notes and SQL kept from September 2026. |

## Run it locally

```
npm install
npm run dev
```

Logging in from a local address talks to the real Supabase project.

## Check a change

```
npm test
```

This opens every public page, the login, sign-up and activation screens and every workspace page on desktop and phone, and fails on any missing file or script error. It then runs the behaviour checks in `tests/qa/flows.py` (code journey, loading) `tests/qa/home.py` (Accueil dashboard, CNC countdown) `tests/qa/pages.py` (Concentration, Calendrier, Matières and Annales CNC: shared look and navigation) `tests/qa/course.py` (chapter courses: steps and XP, values shown by the moving figures, Back button, every chapter on every screen size) `tests/qa/landing.py` (public home page: product tour video, XP section) `tests/qa/colle.py` (Colle: solo, duo on two phones, question submission, moderation, upgrade screen) `tests/qa/epreuve.py` (Mode Épreuve: full-screen exam, barème, Mes épreuves) and `tests/qa/prepa.py` (prépa picker at sign-up and in Mon compte). No network and no real accounts are used. It needs Python with Playwright and a Chromium build.

## Publish

Pushing to `main` runs the "Publish site" workflow, which copies `dist/` to the `gh-pages` branch. GitHub Pages serves that branch at the address in `dist/CNAME`.

## Add a chapter's course

1. Copy `dist/cours/physique/regime-transitoire.html` and write the new chapter in it. It has four parts: `course`, `summary`, `easy` and `advanced`. Text is plain HTML, formulas are LaTeX between `\( \)` or `\[ \]`, figures are SVG. A figure with a slider is a `co-lab` block whose `data-lab` names a function in `LABS` (`dist/course.js`).
2. In `dist/course.js`, add a line to `COURSES` with the chapter's key from `dist/cpge-catalog.js`. Without that line, students see nothing.
3. Run `python3 tests/qa/course.py`.
4. After a correction, raise the number after `?v=` on that line, so that students get the new text straight away.
5. Run `python3 tools/fiches.py` to remake the printable fiches in `dist/cours/fiches/`. A new chapter first needs a line in `FIG` (which figures to print).

This repository and everything in `dist/` are public. Paid chapters must not be stored here.

## How the page loads

`dist/index.html` holds both the landing page and the workspace. A visitor reading the landing page downloads only what it shows; the workspace's scripts and most of its stylesheets load when someone has a session or opens login or sign-up. The loader is the last script in `index.html`.

## Access

Prepago AI shows a "Bientôt" page to students; admin accounts still see the real workspace to test it. At sign-up, students can pick their prépa (optional) from a list of public CPGE centres (`dist/prepa-picker.js`) or type it if it isn't listed; it is saved in `profiles.prepa`.

Students get in with an activation code, entered at sign-up or on the activation screen. Codes are created in the admin panel inside the workspace (admin accounts only).

## December 2026 release

Read [QA and rollback](QA-REPORT.md), [performance](PERFORMANCE-REPORT.md), [analytics](ANALYTICS.md), [search visibility](SEO-REPORT.md) and [changes](CHANGELOG.md). Supplement npm test with node tests/qa/save-order.cjs, python3 tests/qa/stats.py and python3 tests/qa/public_pages.py. Production uses the migration recorded in ANALYTICS.md.

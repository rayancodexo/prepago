# QA and release · 26 December 2026

Baseline 917988e included 27 printable sheets, password screening, CSP, per-tab drafts and Instagram Studio. Production release f88b5cf reached the Pages branch as 0fb1241. HTTPS responses matched the release byte for byte for all 17 public URLs, both statistics files, both loader files, admin-dashboard.js, auth.js, home.css, robots.txt and sitemap.xml.

## Findings

- High · A failed queued write could requeue stale state after the next snapshot had succeeded. The isolated reproduction sent versions 1, 2, 1. Sequence and account generation guards now keep the order at 1, 2.
- Medium · Idle prefetch and stylesheet requests fetched private workspace code for public visitors. See PERFORMANCE-REPORT.md.
- Medium · Three public canonical URLs used the apex domain and Contact was missing from the sitemap. All 17 entries now match.
- Low · Changing the number of followed exams shifted the countdown height by six pixels. The card now reserves the height.
- Test maintenance · The baseline screen sweep completed but the flow suite stopped npm test. Its offline network stub blocked password checks, and assertions predated the new boot scripts. The harness now serves a synthetic range response and waits for the UI. Colle and exam checks use the live typography token, moderation waits for KaTeX, and the exam reload test uses sessionStorage.

## Evidence and limits

Individual Chromium runs passed flows (54), home (57), pages (191), landing (23), Colle (52), exam (32), leaderboard (18), prépa selection (33) and Google UI (24). The Instagram publisher passed 10 mock tests without real publication. The statistics fixture verified admin and student visibility, errors, filters, export and close. The homepage, new guides and analytics were checked at 320, 360, 375, 390, 412, 430, 768, 1024, 1280, 1440 and 1920 px. No document overflow was observed on those checks.

All 27 physics resources have four panels and corresponding PDF headers. The full course interaction sweep was interrupted. No claim of a complete npm test pass. Real Google authorization, mailbox delivery, account deletion, every external PDF, real cross-device sessions, DST changes, Firefox, Safari and exhaustive offline and stress tests remain unverified. The signed-in production workspace opened before release. Browser connectivity interrupted the post-release live admin check.

The live aggregate RPC matched independent profile, focus and chapter counts. A request without an admin identity failed and direct raw-table access was denied by grants. Existing student data and policies were not rewritten. No new privileged keys were found in the release diff. Supabase's server-side leaked-password protection remains disabled. The existing browser screening remains active.

## Rollback

From a fresh main branch, revert f88b5cf, 7826de6 and f3fb4c1 in that order using git revert. Resolve any subsequent changes without resetting main. Run QA and push the revert through the existing workflow. Check the served homepage, entry flow and Pages revision. Leave the additive migration in place to avoid data loss. To stop collection from cached clients, revoke EXECUTE on public.touch_section(text) from authenticated and restore the grant only after review. Do not roll back unrelated student or Instagram changes.

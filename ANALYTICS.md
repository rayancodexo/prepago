# Statistiques

Open Administration → Statistiques. The module loads on demand. Each refresh requests one aggregate dataset. Date filters use inclusive Africa/Casablanca days. The comparison ends the day before the selection and spans the same number of days. Daily, 7-day and 30-day counts end on each period’s last date. A partial day is compared with a complete one.

## Definitions

- Student counts use surviving profiles and exclude current admins. Historical totals reflect the remaining population.
- Activity means a completed, undeleted work session, a dated chapter still marked done, or an exam or colle attempt. Login and section visits do not qualify. Chapter dates come from the planner and lack an hour. Undoing progress changes historical totals.
- Activation is the share of new registrations with qualifying activity by period end. Returning counts describe active accounts created before the period. Retention uses exact calendar days after signup and excludes immature observations. The current day is provisional.
- Minutes per reviser divide completed focus time by distinct students completing focus sessions. The daily minutes chart shows total time. Subjects outside the allowlist are grouped. Schools require five profiles. School, track and catalogue data reflect current records.
- Section adoption divides observed distinct users by the profile count at period end. Trusted clicks in the workspace trigger at most one submission per area per page session/day. The server deduplicates across tabs. Disabled or unseen areas have no chart. Retries, automation and partial observation may affect coverage. Missing dates on an observed series mean no recorded interactions.
- The chart CSV includes daily series, KPI comparisons, cohorts, segments, section activity and hourly totals. There is no visitor identifier, registration attribution, campaign history or public conversion rate. Technical errors depend on voluntary reports. Missing links count empty document references, not network failures.

## Database and operations

Migration 20261226120643_study_metrics.sql is applied. The authenticated study_metrics RPC checks cnc_is_admin on every request. No account identifiers, notes, answers or documents are returned. section_days has RLS and no direct student grants. touch_section accepts a fixed area key, derives caller and time server-side, ignores admins and deletes observations outside 90 calendar days on the next new entry. Account deletion cascades. No scheduled worker or third-party tracker.

For larger volumes, measure the cost of the chapter JSON scan and rolling daily counts before adding any indexes or rollups. No background polling. Refresh manually. Run python3 tests/qa/stats.py with the isolated harness.

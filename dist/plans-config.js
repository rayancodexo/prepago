/* Offers and limits. Change the numbers here. /tarifs/ repeats the prices: tests/qa/course_pass.py checks they agree.
   Offers: Gratuit is the organizer, Prépa adds the courses, Prépa + IA adds the AI to Prépa.
   Plans: free, organizer (subscription_plan 'standard') and ai_plus. While FREE_TIER_OPEN is
   false, every student who reaches the workspace (trial, promo or active access) uses the
   organizer limits: nobody is on the free plan yet. */
(function (root) {
  const FREE_TIER_OPEN = false;
  /* Colle simulator: false shows a "Bientôt disponible" page instead. Set to true to reopen it. */
  const COLLE_OPEN = false;
  /* Mode Épreuve: false hides it from the menus and sends its page to Concours. Set to true to bring it back. */
  const EPREUVE_OPEN = false;
  /* Prépa (the course pass): false leaves every course open to everyone. Set to true to lock them, but only once
     the course_lock migration is applied, SUPABASE_SERVICE_KEY is in the repository's secrets and students have a way to pay.
     The publishing step then moves the paid files to private storage (tools/lock_courses.py). */
  const COURSE_PASS_OPEN = false;
  const PRICES = {prepa: 100, prepaIA: 249}; // DH per month
  /* Open without the pass: the first chapter of each year, in maths and in physics. Other subjects are never locked. */
  const FREE_COURSES = ['psi:sup:math:b901bdf472', 'psi:spe:math:8bfa7fbea6', 'psi:sup:physics:ce45f3202d', 'psi:spe:physics:d0a98fd288',
    'mp:sup:math:8bf37b338e', 'mp:spe:math:12cdb104bc', 'mp:sup:physics:b2a2ccaa41', 'mp:spe:physics:5f557c694a'];
  const LIMITS = {
    free: {
      colleSoloPerWeek: 3,   // solo colles per week (Monday to Sunday)
      colleDuo: false,       // duo mode on two phones
      examTimer: true,       // Mode Épreuve with timer
      examHistory: false     // "Mes épreuves" chart and statistics
    },
    organizer: {colleSoloPerWeek: Infinity, colleDuo: true, examTimer: true, examHistory: true},
    ai_plus: {colleSoloPerWeek: Infinity, colleDuo: true, examTimer: true, examHistory: true}
  };
  const NAMES = {free: 'Gratuit', organizer: 'Prepago', ai_plus: 'Prepago AI+'};
  let override = null;

  function hasAccess(profile) {
    if (!profile) return false;
    const now = Date.now(), ends = v => v ? new Date(v).getTime() : 0;
    if (profile.subscription_status === 'active') return !profile.subscription_ends_at || ends(profile.subscription_ends_at) > now;
    if (profile.subscription_status === 'promo') return ends(profile.subscription_ends_at) > now;
    if (profile.subscription_status === 'trial') return ends(profile.trial_ends_at) > now;
    return false;
  }
  function planOf(profile) {
    if (override) return override;
    if (profile?.subscription_plan === 'ai_plus' && hasAccess(profile)) return 'ai_plus';
    if (!FREE_TIER_OPEN || hasAccess(profile)) return 'organizer';
    return 'free';
  }
  // Local checks turn the lock on with window.__QA.coursePassOpen.
  const coursePassOpen = () => COURSE_PASS_OPEN || root.__QA?.coursePassOpen === true;
  const hasCoursePass = profile => Date.parse(profile?.course_pass_ends_at || '') > Date.now();
  /* The same rule as private.has_course_access() in the course_lock migration. */
  const hasPrepa = account => account?.isAdmin === true || hasCoursePass(account?.profile) || planOf(account?.profile) === 'ai_plus';
  const canOpenCourse = (key, account) => !coursePassOpen() || !/:(math|physics):/.test(key) || FREE_COURSES.includes(key) || hasPrepa(account);
  /* A month paid today ends the same day next month, or on that month's last day. */
  function monthEnd(today = new Date()) {
    const last = new Date(today.getFullYear(), today.getMonth() + 2, 0).getDate();
    return new Date(today.getFullYear(), today.getMonth() + 1, Math.min(today.getDate(), last), 23, 59, 59);
  }
  const limitsOf = profile => LIMITS[planOf(profile)];
  /* {ok:true} or {ok:false, feature, plan, message} for the upgrade screen. usage.collesThisWeek
     is the number of solo colles already done this week. */
  function check(feature, profile, usage = {}) {
    const plan = planOf(profile), limits = LIMITS[plan];
    if (feature === 'colleSolo' && (usage.collesThisWeek || 0) >= limits.colleSoloPerWeek)
      return {ok: false, feature, plan, message: `Ta formule comprend ${limits.colleSoloPerWeek} colles par semaine. Tu les as toutes faites cette semaine.`};
    if (feature === 'colleDuo' && !limits.colleDuo)
      return {ok: false, feature, plan, message: 'Le mode duo, pour passer une colle à deux sur deux téléphones, est inclus dans la formule Prepago.'};
    if (feature === 'examHistory' && !limits.examHistory)
      return {ok: false, feature, plan, message: 'Les courbes et statistiques de Mes épreuves sont incluses dans la formule Prepago.'};
    if (feature === 'examTimer' && !limits.examTimer)
      return {ok: false, feature, plan, message: 'Le Mode Épreuve est inclus dans la formule Prepago.'};
    return {ok: true, feature, plan};
  }
  root.PrepagoPlans = {
    PRICES, FREE_COURSES, coursePassOpen, hasCoursePass, hasPrepa, canOpenCourse, monthEnd,
    FREE_TIER_OPEN, COLLE_OPEN, EPREUVE_OPEN, LIMITS, NAMES, hasAccess, planOf, limitsOf, check,
    /* For tests and previews only: force a plan in this tab. */
    setOverride(plan) { override = LIMITS[plan] ? plan : null; }
  };
})(typeof window !== 'undefined' ? window : globalThis);

// node tests/focus-startup.cjs — no network, clock sleeps, or persisted user data.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const test = require('node:test');

const paused = {
  id: 'fixture', kind: 'work', status: 'paused', subject_name: 'Anglais',
  focus_duration: 1500, break_duration: 300, duration_seconds: 238
};

function room() {
  let now = Date.UTC(2026, 0, 1), tick, visibility, model, actions;
  const context = vm.createContext({
    Date: class extends Date { static now() { return now; } },
    setInterval(fn) { tick = fn; }, setTimeout, clearTimeout, Event, structuredClone,
    currentPage: 'focus', todayISO: () => '2026-01-01', render() {}, save() {}, unlockFocusSound() {},
    state: { subjects: [], focusSettings: {}, focusSessions: [], tasks: [], events: [] },
    document: {
      querySelector: () => ({ querySelector: () => ({}) }),
      addEventListener(name, fn) { if (name === 'visibilitychange') visibility = fn; }
    },
    window: {
      dispatchEvent() {},
      PrepagoFocusStudio: {
        open(next, handlers) { model = next; actions = handlers; },
        close() {}, tick() {}, isOpen: () => true, update(next) { model = next; }
      }
    }
  });
  for (const file of ['focus-core.js', 'focus-workspace.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../dist', file), 'utf8'), context);
  }
  return {
    focus: context.window.PrepagoFocus, now: () => now,
    advance(ms) { now += ms; tick(); }, visibility,
    model: () => model, act: action => actions.action(action)
  };
}

test('unknown → failed → paused, with no proposed timer before confirmation', async () => {
  const r = room();
  let attempts = 0;
  const connection = r.focus.connectAdapter({
    async load() {
      if (!attempts++) throw Error('offline');
      return { rows: [paused] };
    }
  }, 'a');
  assert.equal(r.model().state, 'loading');
  assert.equal(r.model().left, undefined);
  await connection;
  assert.equal(r.model().state, 'error');
  assert.equal(r.model().primary, undefined);
  await r.focus.retry();
  assert.equal(r.model().state, 'paused');
  assert.equal(r.model().primary.action, 'resume');
  assert.equal(r.model().left, 1262);
  r.advance(5000);
  assert.equal(r.focus.remaining(), 1262);
});

test('an abandoned connection cannot replace the next account or block it', async () => {
  const r = room();
  const old = Promise.withResolvers();
  const abandoned = r.focus.connectAdapter({ load: () => old.promise }, 'old');
  await r.focus.connectAdapter({ load: () => ({ rows: [], config: {work: 50} }) }, 'new');
  await abandoned;
  old.resolve({rows: [paused]});
  await Promise.resolve();
  assert.equal(r.focus.sessionState(), 'empty');
  assert.equal(r.model().left, 3000);
  assert.equal(r.model().primary.action, 'start');
});

test('slow history fetch counts once and a late refresh cannot undo pause', async () => {
  const r = room();
  const start = r.now();
  const active = {...paused, status: 'active', resumed_at: new Date(start).toISOString()};
  const refresh = Promise.withResolvers();
  let calls = 0;
  await r.focus.connectAdapter({
    load() {
      if (calls++) return refresh.promise;
      r.advance(3000);
      return { rows: [active], server_now: active.resumed_at, syncedAt: start };
    },
    action: async () => ({session: {...paused, duration_seconds: 243}})
  }, 'a');
  assert.equal(r.model().state, 'active');
  assert.equal(r.model().left, 1259);
  r.advance(2000);
  assert.equal(r.focus.remaining(), 1257);
  r.visibility();
  await r.act('pause');
  refresh.resolve({rows: [active]});
  await new Promise(resolve => setImmediate(resolve));
  r.advance(2000);
  assert.equal(r.focus.sessionState(), 'paused');
  assert.equal(r.focus.remaining(), 1257);
});

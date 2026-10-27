const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const app = fs.readFileSync(require.resolve("../app.js"), "utf8");
const fn = (name) => app.match(new RegExp("^(?:async )?function " + name + "\\([^]*?^}", "m"))[0];

function harness() {
  const c = {
    authStorage: { blocked: false }, manualSignOutInProgress: false,
    navigator: { onLine: false }, currentUser: null, isOfflineReadOnly: true,
    cloudLoaded: false, calculatorCloudLoaded: false, sessionGeneration: 1,
    notocPolicyLoadedUserId: null, notocPolicySource: "cache",
    setSignedInState(user) { c.signInScreen = !user; c.currentUser = user; },
    useTrustedOfflineAccess() { c.savedAccess = true; return true; },
    startOfflineMode() { c.savedAccess = true; },
    setAuthRefreshEnabled() {},
    async loadCloudRequests() { c.cloudReads = (c.cloudReads || 0) + 1; },
    async loadCloudCalculatorState() { c.cloudReads = (c.cloudReads || 0) + 1; },
    async loadNotocPolicy() {}, refreshTelegramStatus() {},
  };
  vm.runInNewContext(fn("handleSession"), c);
  return c;
}

test("a delayed null initial session cannot replace trusted offline access with sign-in", async () => {
  const c = harness();
  await c.handleSession(null);
  assert.notEqual(c.signInScreen, true);
  assert.equal(c.savedAccess, true);
});

test("repeated offline SDK session events never enable cloud access or close the saved tool", async () => {
  const c = harness();
  for (const session of [null, { user: { id: "cached-owner" } }, null, null]) await c.handleSession(session);
  assert.notEqual(c.signInScreen, true);
  assert.equal(c.cloudReads || 0, 0);
  assert.equal(c.currentUser, null);
});

test("an online network indicator and missing cloud session still preserve trusted local access", async () => {
  const c = harness(); c.navigator.onLine = true;
  await c.handleSession(null);
  assert.equal(c.savedAccess, true);
  assert.notEqual(c.signInScreen, true);
});

test("explicit sign-out cannot be undone by a late SDK callback", async () => {
  const c = harness(); c.authStorage.blocked = true;
  await c.handleSession({ user: { id: "cached-owner" } });
  assert.equal(c.savedAccess, undefined);
  assert.equal(c.currentUser, null);
});

test("a new online device without a trusted grant still needs sign-in", async () => {
  const c = harness(); c.navigator.onLine = true;
  c.useTrustedOfflineAccess = () => false;
  await c.handleSession(null);
  assert.equal(c.signInScreen, true);
  assert.equal(c.savedAccess, undefined);
});

test("an interrupted cloud load cannot continue into calculator or policy loading", async () => {
  const c = harness(); c.navigator.onLine = true;
  c.loadCloudRequests = async () => { c.currentUser = null; c.sessionGeneration += 1; };
  c.loadNotocPolicy = async () => { c.policyRead = true; };
  await c.handleSession({ user: { id: "cached-owner" } });
  assert.equal(c.cloudReads || 0, 0);
  assert.equal(c.policyRead, undefined);
  assert.equal(c.currentUser, null);
});

test("an online response arriving after sign-out cannot restore the former account", async () => {
  const c = harness(); c.navigator.onLine = true;
  c.supabaseClient = { auth: { getSession: async () => {
    c.sessionGeneration += 1; c.authStorage.blocked = true;
    return { data: { session: { user: { id: "former-owner" } } } };
  } } };
  vm.runInNewContext(fn("returnOnline"), c);
  await c.returnOnline();
  assert.equal(c.currentUser, null);
  assert.equal(c.savedAccess, undefined);
});

test("automatic refresh runs only for a visible online cloud session", async () => {
  const c = { navigator: { onLine: true }, document: { hidden: false }, authStorage: { blocked: false },
    manualSignOutInProgress: false, authRefreshEnabled: null, starts: 0, stops: 0,
    supabaseClient: { auth: { startAutoRefresh() { c.starts += 1; }, stopAutoRefresh() { c.stops += 1; } } } };
  vm.runInNewContext(fn("setAuthRefreshEnabled"), c);
  c.setAuthRefreshEnabled(true); c.setAuthRefreshEnabled(true);
  assert.equal(c.starts, 1);
  c.navigator.onLine = false; c.setAuthRefreshEnabled(true);
  assert.equal(c.stops, 1);
  c.navigator.onLine = true; c.document.hidden = true; c.setAuthRefreshEnabled(true);
  assert.equal(c.starts, 1);
  c.document.hidden = false; c.authStorage.blocked = true; c.setAuthRefreshEnabled(true);
  assert.equal(c.starts, 1);
});

test("a late verified NOTOC cache cannot reappear after sign-out", async () => {
  const c = { sessionGeneration: 1, authStorage: { blocked: false }, deviceStorage: { owner: "owner" },
    notocPolicyApi: { setHandlingCodeMapping() { c.applied = true; }, setMobilityAidPolicy() {} },
    notocPolicyStore: { verifyRecord: async () => {
      c.sessionGeneration += 1; c.authStorage.blocked = true;
      return { mapping: {}, mobilityAidPolicy: {} };
    } } };
  vm.runInNewContext(fn("applyNotocPolicyRecord"), c);
  assert.equal(await c.applyNotocPolicyRecord({}, "owner", "cache"), false);
  assert.equal(c.applied, undefined);
});

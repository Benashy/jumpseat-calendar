const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const app = fs.readFileSync(require.resolve("../app.js"), "utf8");
const fn = name => app.match(new RegExp("^(?:async )?function " + name + "\\([^]*?^}", "m"))[0];

function harness() {
  const nodes = new Map();
  const c = { currentUser: { id: "owner" }, sessionGeneration: 1, navigator: { onLine: true }, isOfflineReadOnly: false,
    calculatorChangeRevision: 2, calculatorLoadGeneration: 0, calculatorCloudLoaded: false, calculatorCloudUpdatedAt: "old", calculatorLocalBaseUpdatedAt: "old",
    calculatorLocalDirty: true, calculatorLocalModifiedAt: "local-time", calculatorConflictGeneration: 0,
    calculatorSaveTimer: null, calculatorRetryTimer: null, pendingCalculatorConflict: null,
    document: { querySelector(id) { if (!nodes.has(id)) nodes.set(id, { disabled: false, textContent: "" }); return nodes.get(id); } },
    window: { clearTimeout() {}, OpsDeckData: require("../data-portability") },
    applyCalculatorState(state) { c.applied = state; return c.expired || false; },
    saveCalculatorEnvelope() { c.persisted = true; },
    async saveCloudCalculatorState() { c.saved = true; }, setCloudSuccessStatus() { c.success = true; }, setSyncStatus() {},
    closeCalculatorConflict() { c.pendingCalculatorConflict = null; c.closed = true; },
    renderCalculatorConflict() { c.rendered = true; },
  };
  c.pendingCalculatorConflict = { owner: "owner", generation: 1, state: {}, updatedAt: "cloud-time" };
  c.response = { data: { state: { schemaVersion: 5 }, updated_at: "cloud-time" }, error: null };
  c.supabaseClient = { from(table) {
    assert.equal(table, "opsdeck_calculator_state");
    return { select() { return this; }, eq() { return this; }, async maybeSingle() { return c.response; } };
  } };
  vm.createContext(c);
  for (const name of ["calculatorConflictCurrent", "resolveCalculatorConflict", "handleCalculatorCloudConflict"]) vm.runInContext(fn(name), c);
  return { c, nodes };
}

test("keeping this device retains live local inputs and uses the compared cloud revision", async () => {
  const { c } = harness();
  await c.resolveCalculatorConflict(false);
  assert.equal(c.applied, undefined);
  assert.equal(c.saved, true); assert.equal(c.persisted, true);
  assert.equal(c.calculatorLocalBaseUpdatedAt, "cloud-time");
  assert.equal(c.calculatorCloudUpdatedAt, "cloud-time");
  assert.equal(c.pendingCalculatorConflict, null);
  assert.equal(c.calculatorLoadGeneration, 1);
  assert.equal(c.calculatorChangeRevision, 3);
});

test("cloud choice rechecks the exact revision and changes only the calculator", async () => {
  const { c } = harness();
  await c.resolveCalculatorConflict(true);
  assert.equal(c.applied.schemaVersion, 5);
  assert.equal(c.saved, undefined); assert.equal(c.success, true);
  assert.equal(c.calculatorLocalDirty, false);
  assert.equal(c.calculatorLocalModifiedAt, "cloud-time");
});

test("a cloud copy that changed again needs a second deliberate choice", async () => {
  const { c, nodes } = harness(); c.response.data.updated_at = "newer-time";
  await c.resolveCalculatorConflict(true);
  assert.equal(c.applied, undefined); assert.equal(c.saved, undefined);
  assert.equal(c.pendingCalculatorConflict.updatedAt, "newer-time");
  assert.equal(c.rendered, true);
  assert.match(nodes.get("#calculatorConflictStatus").textContent, /changed again/);
});

test("offline or another account cannot resolve the former owner's conflict", async () => {
  for (const mode of ["offline", "account", "generation"]) {
    const { c } = harness();
    if (mode === "offline") c.navigator.onLine = false;
    if (mode === "account") c.currentUser.id = "another";
    if (mode === "generation") c.sessionGeneration++;
    await c.resolveCalculatorConflict(true);
    assert.equal(c.applied, undefined); assert.equal(c.saved, undefined);
  }
});

test("a late cloud choice response cannot cross sign-out", async () => {
  const { c } = harness(); let release;
  c.response = new Promise(resolve => { release = resolve; });
  const operation = c.resolveCalculatorConflict(true);
  c.currentUser = null; c.sessionGeneration++;
  release({ data: { state: {}, updated_at: "cloud-time" }, error: null }); await operation;
  assert.equal(c.applied, undefined); assert.equal(c.persisted, undefined);
});

test("cloud errors preserve both copies and re-enable the choice controls", async () => {
  const { c, nodes } = harness(); c.response = { error: { message: "Offline" } };
  await c.resolveCalculatorConflict(true);
  assert.equal(c.applied, undefined); assert.equal(c.closed, undefined);
  assert.equal(nodes.get("#useCalculatorCloudButton").disabled, false);
  assert.match(nodes.get("#calculatorConflictStatus").textContent, /unchanged/);
});

test("choosing an expired cloud calculation preserves the existing 72-hour reset", async () => {
  const { c } = harness(); c.expired = true;
  await c.resolveCalculatorConflict(true);
  assert.equal(c.calculatorLocalDirty, true); assert.equal(c.saved, true);
});

test("conflict loading accepts a supplied snapshot without a second read", async () => {
  const { c } = harness();
  c.supabaseClient.from = () => { throw new Error("Unneeded read"); };
  await c.handleCalculatorCloudConflict({ state: {}, updated_at: "latest" });
  assert.equal(c.pendingCalculatorConflict.updatedAt, "latest");
  assert.equal(c.pendingCalculatorConflict.owner, "owner");
  assert.equal(c.rendered, true);
});

test("conflict fetch cannot show another owner's late data", async () => {
  const { c } = harness(); c.pendingCalculatorConflict = null; let release;
  c.response = new Promise(resolve => { release = resolve; });
  const operation = c.handleCalculatorCloudConflict();
  c.currentUser = { id: "other" }; c.sessionGeneration++;
  release({ data: { state: {}, updated_at: "late" } }); await operation;
  assert.equal(c.pendingCalculatorConflict, null); assert.equal(c.rendered, undefined);
});

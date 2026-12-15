const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { createHash, webcrypto } = require("node:crypto");
const backup = require("../checklist-backup");
const pdf = Buffer.from("%PDF-1.4\n% synthetic personal reference\n%%EOF\n");
const hash = createHash("sha256").update(pdf).digest("hex");
const descriptor = { id: "goAround", key: "go-around", sha256: hash, filename: "Synthetic-Reference.pdf" };
const record = () => ({ checklist_key: descriptor.key, content_sha256: hash, pdf_sha256: hash,
  filename: descriptor.filename, pdf_base64: pdf.toString("base64") });
function harness() {
  const data = new Map();
  const storage = { getItem: key => data.get(key) || null, setItem: (key, value) => data.set(key, value), removeItem: key => data.delete(key) };
  const nodes = new Map();
  const document = { querySelector(id) {
    if (!nodes.has(id)) nodes.set(id, { attributes: {}, textContent: "", setAttribute(k, v) { this.attributes[k] = v; }, removeAttribute(k) { delete this.attributes[k]; if (k === "href") delete this.href; } });
    return nodes.get(id);
  } };
  const urls = new Map(); const revoked = [];
  const c = { document, crypto: webcrypto, atob, Blob, module: { exports: {} },
    URL: { createObjectURL(blob) { const key = `blob:test-${urls.size}`; urls.set(key, blob); return key; }, revokeObjectURL(url) { revoked.push(url); } } };
  vm.runInNewContext(fs.readFileSync(require.resolve("../reference-pdf"), "utf8"), c);
  const ui = c.module.exports.mount({ storage, descriptor, backup });
  return { ui, storage, data, nodes, urls, revoked, api: c.module.exports };
}
test("go-around production descriptor pins the exact approved version 8 binary", () => {
  const c = harness();
  assert.equal(c.api.GO_AROUND.sha256, "5bcb03df7afd780b549c8c793ee1fc5e344e7e9f032d6468dd85ca1b35e7c358");
  assert.equal(c.api.GO_AROUND.filename, "A320neo_Go_Around_Cruise_Brief_v8.pdf");
});
test("RTO pins the exact personal draft file v9.1, not the earlier v9", () => {
  const { RTO } = harness().api;
  assert.equal(RTO.sha256, "5c89c2cc29d6c47914adeeaf8691d9f4fc007f63b8fb8f29ede931c4877ffb63");
  assert.equal(RTO.filename, "A320neo_Rejected_Takeoff_Brief_v9.1.pdf");
  assert.match(RTO.revision, /DRAFT 09 \(file v9\.1\)/);
});
test("EFATO pins the approved v10.1 file and all sheets match the release manifest", () => {
  const { RTO, EFATO, GO_AROUND } = harness().api;
  assert.equal(EFATO.sha256, "c21d87dd48b8d084e57b3f720203e55431510a48168ea282e53238da4d47dfbb");
  assert.equal(EFATO.filename, "A320neo_Engine_Failure_After_Takeoff_Brief_v10.1.pdf");
  assert.match(EFATO.revision, /REV 10 \(file v10\.1\)/);
  const { checklists } = require("../checklist-release.json");
  for (const sheet of [RTO, EFATO, GO_AROUND]) {
    assert.deepEqual(checklists[sheet.key], { pdfOnly: true, contentSha256: sheet.sha256, pdfSha256: sheet.sha256 });
  }
});
test("the two tiles cannot share an owner cache, link or record", async () => {
  const c = harness();
  const other = { ...descriptor, id: "efato", key: "efato", filename: "Synthetic-EFATO.pdf" };
  const efato = c.api.mount({ storage: c.storage, descriptor: other, backup });
  await c.ui.setContext("owner", async () => record());
  assert.equal(await efato.setContext("owner", async () => record()), false);
  assert.equal(await efato.ready(), false);
  assert.equal(await efato.setContext("owner", async () => ({ ...record(), filename: other.filename, checklist_key: other.key })), true);
  assert.notEqual(c.nodes.get("#efatoOpenLink").href, c.nodes.get("#goAroundOpenLink").href);
  await efato.forget();
  assert.equal(await efato.ready("owner"), false);
  assert.equal(await c.ui.ready(), true);
  assert.equal(c.ui.available, true);
});
test("the go-around tile opens the verified PDF bytes without a forced download", async () => {
  const c = harness();
  assert.equal(await c.ui.setContext("owner", async () => record()), true);
  assert.equal(await c.ui.ready(), true);
  const link = c.nodes.get("#goAroundOpenLink");
  assert.equal(link.attributes["aria-disabled"], undefined);
  assert.equal(link.download, undefined);
  assert.equal(c.nodes.has("#goAroundDownloadLink"), false);
  assert.deepEqual(Buffer.from(await c.urls.get(link.href).arrayBuffer()), pdf);
});
test("offline reopening uses the owner-specific saved PDF without a cloud call", async () => {
  const c = harness(); await c.ui.setContext("owner", async () => record());
  await c.ui.setContext(null);
  assert.equal(await c.ui.setContext("owner", async () => { throw new Error("must not fetch cached PDF"); }), true);
  assert.equal(await c.ui.ready("other"), false);
});
test("a self-consistent PDF with a different digest or filename is not approved", async () => {
  for (const change of [{ pdf_sha256: "b".repeat(64) }, { filename: "Other.pdf" }]) {
    const c = harness();
    assert.equal(await c.ui.setContext("owner", async () => ({ ...record(), ...change })), false);
    assert.equal(c.nodes.get("#goAroundOpenLink").href, undefined);
    assert.equal(await c.ui.ready(), false);
  }
});
test("sign-out removes the PDF cache, disables links and revokes its object URL", async () => {
  const c = harness(); await c.ui.setContext("owner", async () => record());
  const prior = c.nodes.get("#goAroundOpenLink").href;
  await c.ui.forget();
  assert.equal(c.nodes.get("#goAroundOpenLink").href, undefined);
  assert.equal(c.nodes.get("#goAroundOpenLink").attributes["aria-disabled"], "true");
  assert.ok(c.revoked.includes(prior));
  assert.equal(await c.ui.ready("owner"), false);
});
test("a late PDF response cannot restore links or cache after sign-out", async () => {
  const c = harness(); let release;
  const pending = c.ui.setContext("owner", () => new Promise(resolve => { release = resolve; }));
  await new Promise(resolve => setImmediate(resolve));
  await c.ui.forget(); release(record()); await pending;
  assert.equal(c.nodes.get("#goAroundOpenLink").href, undefined);
  assert.equal(c.data.size, 0);
});
test("failed storage permits this-session PDF access without claiming offline preparation", async () => {
  const c = harness(); c.storage.setItem = () => { throw new Error("Quota exceeded"); };
  assert.equal(await c.ui.setContext("owner", async () => record()), true);
  assert.equal(await c.ui.ready(), false);
  assert.doesNotMatch(c.nodes.get("#goAroundPdfStatus").textContent, /Prepared for offline/);
});

test("in-memory fallback is not a saved PDF; preparation retries the write without a second fetch", async () => {
  const c = harness();
  const realWrite = c.storage.setItem;
  c.storage.setItem = () => { throw new Error("Quota exceeded"); };
  const storage = require("../device-storage").create(() => c.storage);
  storage.setOwner("owner");
  const ui = c.api.mount({ storage, descriptor, backup });
  let calls = 0;
  await ui.setContext("owner", async () => { calls++; return record(); });
  assert.equal(ui.available, true);
  assert.equal(storage.saved, false);
  assert.equal(await ui.ready(), false);
  c.storage.setItem = realWrite;
  await ui.prepareOffline();
  assert.equal(calls, 1);
  assert.equal(storage.saved, true);
  assert.equal(await ui.ready(), true);
  assert.equal(await ui.ready("another-owner"), false);
});

test("a retry in progress cannot write back a signed-out owner's PDF", async () => {
  const c = harness();
  await c.ui.setContext("owner", async () => record());
  c.data.clear();
  const retry = c.ui.prepareOffline();
  await c.ui.forget();
  await retry;
  assert.equal(c.data.size, 0);
  assert.equal(c.ui.available, false);
});

test("same-owner loader replacement automatically retries after the old request fails", async () => {
  const c = harness(); let reject; let calls = 0;
  const old = c.ui.setContext("owner", () => new Promise((resolve, fail) => { reject = fail; }));
  await new Promise(resolve => setImmediate(resolve));
  const next = c.ui.setContext("owner", async () => { calls++; return record(); });
  reject(new Error("Old connection failed"));
  assert.equal(await old, true);
  assert.equal(await next, true);
  assert.equal(calls, 1);
  assert.equal(await c.ui.ready(), true);
});

test("a failed replacement is not retried indefinitely and cannot cross a sign-out", async () => {
  const c = harness(); let reject; let calls = 0;
  const old = c.ui.setContext("owner", () => new Promise((resolve, fail) => { reject = fail; }));
  await new Promise(resolve => setImmediate(resolve));
  const next = c.ui.setContext("owner", async () => { calls++; throw new Error("Still unavailable"); });
  reject(new Error("Old connection failed"));
  assert.equal(await old, false); assert.equal(await next, false);
  assert.equal(calls, 1);
  await c.ui.forget();
  assert.equal(await c.ui.ready(), false);
});

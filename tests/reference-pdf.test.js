const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { createHash, webcrypto } = require("node:crypto");
const backup = require("../checklist-backup");
const pdf = Buffer.from("%PDF-1.4\n% synthetic personal reference\n%%EOF\n");
const hash = createHash("sha256").update(pdf).digest("hex");
const descriptor = { key: "go-around", sha256: hash, filename: "Synthetic-Reference.pdf" };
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
  assert.match(c.nodes.get("#goAroundPdfStatus").textContent, /Offline copy could not be saved/);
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

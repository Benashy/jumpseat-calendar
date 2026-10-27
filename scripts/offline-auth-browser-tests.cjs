const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const { webcrypto } = require("node:crypto");
const { chromium, webkit } = require("playwright");
const gps = require("../gps-checklist-core");
const root = path.resolve(__dirname, "..");
const output = process.env.BROWSER_OUTPUT || path.join(root, "test-results");
const owner = "11111111-1111-4111-8111-111111111111";
const policy = {
  schemaVersion: 1, id: "offline-auth-test", title: "Synthetic offline test", revision: "Test", introduction: [],
  sections: [{ id: "test", title: "Test", canHide: true, blocks: [{ id: "action", type: "action", text: "Synthetic saved action" }] }],
  sources: [{ document: "Synthetic source", section: "Test", revision: "Test", pages: "1" }],
};
const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png" };
const jwt = (expiry) => [Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url"),
  Buffer.from(JSON.stringify({ sub: owner, aud: "authenticated", role: "authenticated", exp: expiry })).toString("base64url"), "synthetic-test-signature"].join(".");
const session = (expiry) => ({ access_token: jwt(expiry), refresh_token: "synthetic-test-refresh", expires_at: expiry,
  expires_in: 3600, token_type: "bearer", user: { id: owner, email: "synthetic@example.test", aud: "authenticated", app_metadata: {}, user_metadata: {} } });

(async () => {
  fs.mkdirSync(output, { recursive: true });
  const record = { userId: owner, checklist: policy, content_sha256: await gps.policyHash(policy, webcrypto) };
  const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    const file = path.resolve(root, "." + (pathname === "/" ? "/index.html" : pathname));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "content-type": mime[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" });
    res.end(fs.readFileSync(file));
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  let browser;
  const results = [];
  try {
    const engine = process.env.BROWSER_ENGINE === "webkit" ? webkit : chromium;
    browser = await engine.launch({ headless: true, ...(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : {}) });
    async function context({ prepared = true, expired = false, online = false, blocked = false } = {}) {
      const c = await browser.newContext({ serviceWorkers: "block", viewport: { width: 834, height: 1194 } });
      await c.addInitScript(({ owner, record, policyKey, prepared, online, blocked, token }) => {
        window.testOnline = online;
        Object.defineProperty(navigator, "onLine", { get: () => window.testOnline, configurable: true });
        if (localStorage.getItem("offline-auth-test-seeded")) return;
        localStorage.setItem("offline-auth-test-seeded", "true");
        if (prepared) {
          localStorage.setItem("opsdeck-trusted-offline-device-v1", JSON.stringify({ schemaVersion: 1, userId: owner, verifiedAt: new Date().toISOString() }));
          localStorage.setItem(policyKey, JSON.stringify(record));
        }
        if (token) localStorage.setItem("sb-kztwizifuhuvbccyycdm-auth-token", JSON.stringify(token));
        if (blocked) localStorage.setItem("opsdeck-explicit-sign-out-v1", "true");
      }, { owner, record, policyKey: gps.storageKey("policy", owner), prepared, online, blocked,
        token: expired ? session(Math.floor(Date.now() / 1000) - 3600) : null });
      await c.route("**/*", async route => {
        const url = new URL(route.request().url());
        if (url.origin === base) { await route.continue(); return; }
        if (route.request().method() === "POST" && url.pathname.endsWith("/auth/v1/token")) {
          await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(session(Math.floor(Date.now() / 1000) + 3600)) }); return;
        }
        if (url.pathname.includes("/rest/v1/")) {
          const value = route.request().method() === "GET" ? null : { updated_at: new Date().toISOString() };
          await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(value) }); return;
        }
        await route.abort();
      });
      return c;
    }
    async function assertSaved(page) {
      assert.equal(await page.locator("#authPanel").isVisible(), false);
      assert.equal(await page.locator("#gpsView").isVisible(), true);
      assert.equal(await page.locator('[data-gps-item="action"]').isChecked(), true);
      assert.equal(await page.evaluate(() => currentUser), null);
      assert.equal(await page.evaluate(() => isOfflineReadOnly), true);
      assert.equal(await page.locator("#openAddRequestButton").isEnabled(), false);
    }
    const c = await context(); const page = await c.newPage();
    await page.goto(base);
    await page.waitForTimeout(250);
    assert.equal(await page.locator("#authPanel").isVisible(), false);
    await page.locator("#checksToolTab").click(); await page.locator("#openGpsButton").click();
    await page.locator('[data-gps-item="action"]').check();
    for (const [event, value] of [["INITIAL_SESSION", null], ["SIGNED_OUT", null], ["TOKEN_REFRESHED", session(1)], ["SIGNED_IN", session(1)]]) {
      await page.evaluate(async ({ event, value }) => { await supabaseClient.auth._notifyAllSubscribers(event, value); }, { event, value });
      await page.waitForTimeout(30); await assertSaved(page);
    }
    await page.evaluate(() => signIn()); await assertSaved(page);
    await page.screenshot({ path: path.join(output, "ipad-offline-auth-gps.png"), fullPage: true });
    await page.locator("#gpsSettingsButton").click();
    assert.equal(await page.locator("#resumeCloudSignInButton").isVisible(), true);
    await page.locator("#resumeCloudSignInButton").click();
    assert.equal(await page.locator("#authPanel").isVisible(), false);
    for (const [name, width, height] of [["ipad", 834, 1194], ["iphone", 390, 844]]) {
      await page.setViewportSize({ width, height });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true);
      await page.screenshot({ path: path.join(output, `${name}-offline-auth-settings.png`), fullPage: true });
    }
    await page.setViewportSize({ width: 834, height: 1194 });
    await page.locator("#checksToolTab").click(); await page.locator("#openGpsButton").click(); await assertSaved(page);
    results.push("real SDK initial/null/expired-session notifications and offline Sign in preserve the selected GPS tool and ticks");
    await page.evaluate(() => { window.testOnline = true; window.dispatchEvent(new Event("online")); });
    await page.waitForTimeout(100); await assertSaved(page);
    await page.evaluate(() => handleSession(null)); await assertSaved(page);
    results.push("a misleading online event with no cloud session never unlocks writes or closes cached guidance");
    await page.locator("#gpsSettingsButton").click();
    await page.locator("#resumeCloudSignInButton").click();
    assert.equal(await page.locator("#authPanel").isVisible(), true);
    assert.equal(await page.locator(".layout").isVisible(), true);
    page.on("dialog", dialog => dialog.accept());
    await page.evaluate(async () => {
      document.querySelector("#authEmail").value = "synthetic@example.test";
      document.querySelector("#authPassword").value = "synthetic-test-password";
      await signIn();
    });
    await page.waitForFunction(() => currentUser?.id && !isOfflineReadOnly && cloudLoaded && calculatorCloudLoaded);
    await page.locator("#checksToolTab").click(); await page.locator("#openGpsButton").click();
    assert.equal(await page.locator("#gpsView").isVisible(), true);
    assert.equal(await page.locator('[data-gps-item="action"]').isChecked(), true);
    await page.evaluate(() => { window.testOnline = false; window.dispatchEvent(new Event("offline")); });
    await assertSaved(page);
    results.push("a successful SDK password sign-in reconnects cloud access without moving the GPS view; disconnecting preserves it again");
    await page.evaluate(() => signOut());
    await page.reload(); await page.waitForTimeout(200);
    assert.equal(await page.evaluate(() => authStorage.blocked), true);
    assert.equal(await page.evaluate(() => offlineDeviceApi.read(deviceStorage)), null);
    assert.equal(await page.locator("#authPanel").isVisible(), true);
    assert.equal(await page.locator(".layout").isVisible(), false);
    await page.evaluate(async () => { await supabaseClient.auth._notifyAllSubscribers("SIGNED_IN", { user: { id: "11111111-1111-4111-8111-111111111111" } }); await signIn(); });
    await page.waitForTimeout(50);
    assert.equal(await page.locator(".layout").isVisible(), false);
    await c.close(); results.push("explicit offline sign-out removes the trusted grant and callbacks/offline sign-in cannot restore private access");

    const expired = await context({ expired: true }); const expPage = await expired.newPage();
    let cloudRequests = 0;
    expPage.on("request", request => { if (request.url().includes(".supabase.co")) cloudRequests += 1; });
    await expPage.goto(base); await expPage.locator("#checksToolTab").click(); await expPage.locator("#openGpsButton").click();
    await expPage.locator('[data-gps-item="action"]').check();
    for (let i = 0; i < 19; i++) {
      await expPage.waitForTimeout(5000);
      await expPage.evaluate(async () => { await supabaseClient.auth._notifyAllSubscribers("INITIAL_SESSION", null); });
      await expPage.waitForTimeout(20); await assertSaved(expPage);
    }
    assert.equal(cloudRequests, 0);
    await expPage.reload(); await expPage.waitForTimeout(250);
    await expPage.locator("#checksToolTab").click(); await expPage.locator("#openGpsButton").click();
    await assertSaved(expPage);
    await expired.close(); results.push("expired stored SDK token: saved GPS remains usable for 95 real seconds and after reopening, with no cloud requests");

    for (const options of [{ prepared: false, online: true }, { blocked: true }]) {
      const fresh = await context(options); const freshPage = await fresh.newPage(); await freshPage.goto(base); await freshPage.waitForTimeout(200);
      assert.equal(await freshPage.locator("#authPanel").isVisible(), true);
      assert.equal(await freshPage.locator(".layout").isVisible(), false);
      await fresh.close();
    }
    results.push("fresh online devices and explicitly blocked devices still require sign-in");
    console.log(JSON.stringify({ passed: results.length, checks: results }, null, 2));
    fs.writeFileSync(path.join(output, "offline-auth-results.json"), JSON.stringify(results, null, 2));
  } finally { if (browser) await browser.close(); await new Promise(resolve => server.close(resolve)); }
})().catch(error => { console.error(error); process.exitCode = 1; });

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const { webcrypto } = require("node:crypto");
const { chromium, webkit } = require("playwright");
const gpsCore = require("../gps-checklist-core");
const lvtoCore = require("../lvto-checklist-core");
const coldCore = require("../cold-checklist-core");
const root = path.resolve(__dirname, "..");
const output = process.env.BROWSER_OUTPUT || path.join(root, "test-results");
const gpsPolicy = {
  schemaVersion: 1, id: "synthetic-gps", title: "Synthetic checklist", revision: "Test revision", introduction: [],
  sections: [{ id: "preparation", title: "Preparation", canHide: true, blocks: [
    { id: "first", type: "action", text: "First test action" },
    { id: "second", type: "action", text: "Second test action" },
  ] }], sources: [{ document: "Synthetic source", section: "Test", revision: "Test", pages: "1" }],
};
const lvtoPolicy = require("../tests/lvto-fixture").fixture();
const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png" };

(async () => {
  fs.mkdirSync(output, { recursive: true });
  const fixtures = {
    gps: { checklist: gpsPolicy, content_sha256: await gpsCore.policyHash(gpsPolicy, webcrypto) },
    lvto: { checklist: lvtoPolicy, content_sha256: await lvtoCore.policyHash(lvtoPolicy, webcrypto) },
    cold: { checklist: require("../tests/cold-fixture").fixture(), content_sha256: await coldCore.policyHash(require("../tests/cold-fixture").fixture(), webcrypto) },
  };
  let networkBlocked = false;
  let nextWorker = false;
  const server = http.createServer((req, res) => {
    if (networkBlocked) { res.writeHead(403, { "content-type": "text/html" }); res.end("Restricted Wi-Fi"); return; }
    const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    const fixture = pathname.match(/^\/__([a-z]+)-checklist-preview.json$/)?.[1];
    if (fixtures[fixture]) { res.writeHead(200, { "content-type": "application/json" }); res.end(JSON.stringify(fixtures[fixture])); return; }
    const file = path.resolve(root, "." + (pathname === "/" ? "/index.html" : pathname));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "content-type": mime[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" });
    let body = fs.readFileSync(file);
    if (nextWorker && pathname === "/service-worker.js") body = Buffer.from(body.toString().replace(/(const CACHE_NAME = "[^"]+)"/, '$1-test-update"'));
    res.end(body);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const engine = process.env.BROWSER_ENGINE === "webkit" ? webkit : chromium;
  const browser = await engine.launch({ headless: true, ...(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : {}) });
  const results = [];
  const context = async (options = {}) => {
    const c = await browser.newContext({ serviceWorkers: "block", ...options });
    await c.route("**/*", (route) => new URL(route.request().url()).origin === base ? route.continue() : route.abort());
    return c;
  };
  const { RTO, EFATO, GO_AROUND } = require("../reference-pdf");
  const references = [
    [RTO, process.env.PRIVATE_RTO_PDF],
    [EFATO, process.env.PRIVATE_EFATO_PDF],
    [GO_AROUND, process.env.PRIVATE_REFERENCE_PDF],
  ].map(([sheet, file]) => {
    const bytes = file ? fs.readFileSync(file) : Buffer.from(`%PDF-1.4\n% synthetic ${sheet.key} test\n%%EOF\n`);
    const sha256 = require("node:crypto").createHash("sha256").update(bytes).digest("hex");
    if (file) assert.equal(sha256, sheet.sha256, "Unexpected private PDF");
    const descriptor = { ...sheet, sha256 };
    const record = { checklist_key: sheet.key, content_sha256: sha256, pdf_sha256: sha256,
      filename: sheet.filename, pdf_base64: bytes.toString("base64") };
    return { descriptor, record };
  });
  async function prepareReference(page, cacheOnly = false) {
    await page.evaluate(async ({ references, cacheOnly }) => {
      window.referenceLoadCalls = 0;
      window.referenceBlobs = {};
      const createUrl = URL.createObjectURL.bind(URL);
      URL.createObjectURL = blob => {
        const url = createUrl(blob);
        window.referenceBlobs[url] = blob;
        return url;
      };
      try {
        for (const [i, { descriptor, record }] of references.entries()) {
          if (briefingSheets[i].descriptor.key !== descriptor.key) throw new Error("Unexpected briefing sheet order");
          await briefingSheets[i].setContext(null);
          const sheet = window.OpsDeckPdfReference.mount({ storage: deviceStorage, descriptor });
          briefingSheets[i] = sheet;
          await sheet.setContext(deviceStorage.owner, async () => {
            window.referenceLoadCalls += 1;
            if (cacheOnly) throw new Error("Offline");
            return record;
          });
        }
      } finally { URL.createObjectURL = createUrl; }
      await checkOfflineReadiness();
    }, { references: cacheOnly ? references.map(({ descriptor }) => ({ descriptor })) : references, cacheOnly });
  }
  async function populatedJumpseat(page, entry = false) {
    await page.evaluate(() => {
      setSignedInState({ id: "11111111-1111-4111-8111-111111111111", email: "synthetic@example.test" });
      cloudLoaded = true; calculatorCloudLoaded = true;
      requests = [{ id: "synthetic", date: todayIso(), flightNumber: "BA123", departureTime: "15:00", routeFrom: "LHR", routeTo: "AMS", availableSeats: 2,
        staff: [{ name: "Synthetic captain with a long surname for testing", baid: true }, { name: "Synthetic first officer", baid: false }],
        notes: "Synthetic sample, no real booking. ".repeat(5) }];
      setSelectedDate(todayIso()); setActiveTool("jumpseat");
    });
    if (entry) await page.locator("#openAddRequestButton").click();
  }
  try {
    for (const [name, viewport] of [["ipad-landscape", { width: 1194, height: 834 }], ["ipad-portrait", { width: 834, height: 1194 }], ["ipad-split", { width: 507, height: 834 }], ["iphone", { width: 390, height: 844 }]]) {
      const c = await context({ viewport }); const page = await c.newPage(); const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.addInitScript(() => {
        window.auditCspErrors = [];
        document.addEventListener("securitypolicyviolation", (event) => window.auditCspErrors.push(event.violatedDirective));
      });
      for (const view of ["home", "add", "checks", "ftl", "gps", "lvto", "cold", "ra", "settings"]) {
        await page.goto(`${base}/?preview&view=${view}`);
        if (["home", "add"].includes(view)) await populatedJumpseat(page, view === "add");
        if (view === "checks") {
          await prepareReference(page);
          assert.deepEqual(await page.locator("#checksView h2").allTextContents(), ["Operational tools", "Briefing sheets"]);
          assert.deepEqual(await page.locator(".checks-action-grid").evaluateAll(groups => groups.map(group =>
            Array.from(group.children, node => node.id))), [
            ["openNotocButton", "openColdButton", "openLvtoButton", "openGpsButton", "openRaCheckButton"],
            ["rtoOpenLink", "efatoOpenLink", "goAroundOpenLink"],
          ]);
          assert.deepEqual(await page.locator(".reference-pdf-card strong").allTextContents(), ["Rejected take-off", "Engine failure after take-off", "Go-around brief"]);
          assert.equal(await page.locator(".briefing-sheets [download], .reference-pdf-card a").count(), 0);
          assert.doesNotMatch(await page.locator(".briefing-sheets").innerText(), /A320|version 8|v9|DRAFT 09|v10|REV 10|Open PDF/);
          assert.equal(await page.locator(".reference-pdf-card[target='_blank'][rel='noopener']").count(), references.length);
        }
        if (view === "gps") await page.locator("[data-gps-item]").first().waitFor();
        if (view === "lvto") await page.locator("[data-lvto-check]").first().waitFor();
        if (view === "cold") await page.locator("#coldView [data-gps-item]").first().waitFor();
        if (view === "settings") {
          await page.locator("#checkOfflineButton").click();
          await page.locator("#offlineReadinessList").waitFor();
          assert.equal(await page.locator("#offlineReadinessList li").count(), 12);
        }
        if (view === "ftl") {
          await page.locator("#ftlClarifications").evaluate((element) => { element.open = true; });
          const cph = page.locator(".station-code-list li").filter({ hasText: "CPH" });
          assert.match(await cph.innerText(), /CPH\s+Check station brief/);
          const fits = await cph.evaluate((element) => {
            const row = element.getBoundingClientRect();
            const note = element.querySelector("span").getBoundingClientRect();
            return note.right <= row.right + 1 && note.bottom <= row.bottom + 1;
          });
          assert.equal(fits, true, `${name}: CPH reporting note overflows`);
          await page.locator(".on-duty-variation-reference").screenshot({ path: path.join(output, `${name}-on-duty-variations.png`) });
          await page.locator("#ftlClarifications").evaluate((element) => { element.open = false; });
          results.push(`${name}: CPH reference uses a readable station-brief referral, not an assumed time`);
        }
        const width = await page.evaluate(() => ({ view: innerWidth, document: document.documentElement.scrollWidth }));
        assert.ok(width.document <= width.view + 1, `${name} ${view}: horizontal page overflow`);
        assert.deepEqual(await page.evaluate(() => window.auditCspErrors), [], "Application violates its own CSP");
        await page.screenshot({ path: path.join(output, `${name}-${view}.png`), fullPage: true });
        results.push(`${name}: ${view}`);
      }
      assert.deepEqual(errors, []);
      await c.close();
    }
    for (const colorScheme of ["light", "dark"]) {
      const c = await context({ viewport: { width: 834, height: 1194 }, colorScheme }); const page = await c.newPage();
      for (const view of ["home", "add", "checks", "ftl", "gps", "lvto", "cold", "ra", "settings"]) {
        await page.goto(`${base}/?preview&view=${view}`);
        if (["home", "add"].includes(view)) await populatedJumpseat(page, view === "add");
        if (view === "checks") {
          await prepareReference(page);
          await page.evaluate(async () => { checkOfflineShell = async () => true; await checkOfflineReadiness(); });
          assert.equal(await page.locator(".briefing-sheets .tool-prepared").count(), references.length);
        }
        if (view === "gps") await page.locator("[data-gps-item]").first().waitFor();
        if (view === "lvto") await page.locator("[data-lvto-check]").first().waitFor();
        if (view === "cold") await page.locator("#coldView [data-gps-item]").first().waitFor();
        if (view === "settings") {
          await page.locator("#checkOfflineButton").click();
          await page.locator("#offlineReadinessList").waitFor();
        }
        // Test instrumentation is evaluated separately; never weaken the shipped CSP for axe.
        await page.evaluate(fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8"));
        const violations = await page.evaluate(async () => (await axe.run(document, {
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] },
        })).violations.map(({ id, nodes }) => ({ id, targets: nodes.map((n) => n.target) })));
        assert.deepEqual(violations, [], `${colorScheme} ${view}: accessibility issues`);
        results.push(`accessibility ${colorScheme}: ${view}`);
      }
      await c.close();
    }
    const c = await context(); const page = await c.newPage();
    await page.goto(`${base}/?preview&view=lvto`);
    await page.locator('[data-lvto-check="action"]').check();
    assert.equal(await page.locator("#lvtoCompletionStatus").innerText(), "CHECKLIST INCOMPLETE");
    assert.equal(await page.locator(".lvto-completion-hint").innerText(), "Return decision required");
    await page.locator('[data-lvto-decision][data-lvto-option="yes"]').click();
    assert.equal(await page.locator("#lvtoCompletionStatus").innerText(), "CHECKLIST INCOMPLETE");
    await page.locator('[data-lvto-field="entered"]').fill("200");
    assert.equal(await page.locator("#lvtoCompletionStatus").innerText(), "CHECKLIST COMPLETE");
    await page.locator('[data-lvto-decision][data-lvto-option="no"]').click();
    assert.equal(await page.locator("#lvtoCompletionStatus").innerText(), "CHECKLIST INCOMPLETE");
    await page.goto(`${base}/?preview&view=ftl`);
    await page.evaluate(() => openElapsedInfo({ currentTarget: document.querySelector("#elapsedInfoButton") }));
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press("Tab");
      assert.ok(await page.evaluate(() => Boolean(document.activeElement.closest("#elapsedInfoDialog"))));
    }
    await page.locator("#elapsedInfoCloseButton").click();
    await page.locator("#ftlToolTab").focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(await page.locator("#checksToolTab").getAttribute("aria-selected"), "true");
    await c.close(); results.push("completion, focus containment and tab keyboard controls");

    const failedStorage = await context();
    await failedStorage.addInitScript(() => { Storage.prototype.setItem = function () { throw new Error("QuotaExceededError"); }; });
    const failingPage = await failedStorage.newPage(); const failureErrors = [];
    failingPage.on("pageerror", (error) => failureErrors.push(error.message));
    await failingPage.goto(`${base}/?preview&view=ftl`);
    assert.ok(await failingPage.locator("#ftlView").isVisible());
    assert.deepEqual(failureErrors, []);
    await failedStorage.close(); results.push("storage failure leaves FDP usable");

    const signedOut = await context(); const signedOutPage = await signedOut.newPage();
    await signedOutPage.goto(`${base}/?preview&view=checks`);
    await signedOutPage.evaluate(async () => {
      setSignedInState({ id: "11111111-1111-4111-8111-111111111111", email: "synthetic@example.test" });
      requests = [{ id: "private-test", date: todayIso(), flightNumber: "BA123", departureTime: "12:00", routeFrom: "LHR", routeTo: "LCA", staff: [{ name: "PRIVATE TEST NAME", baid: false }], notes: "", availableSeats: 1 }];
      saveRequestEnvelope();
      Object.defineProperty(navigator, "onLine", { get: () => false, configurable: true });
      window.sdkSignOutCalls = 0;
      const original = supabaseClient.auth.signOut.bind(supabaseClient.auth);
      supabaseClient.auth.signOut = (...args) => { window.sdkSignOutCalls++; return original(...args); };
      await signOut();
    });
    assert.equal(await signedOutPage.evaluate(() => window.sdkSignOutCalls), 1);
    await signedOut.addInitScript(() => Object.defineProperty(navigator, "onLine", { get: () => false }));
    await signedOutPage.goto(`${base}/`);
    assert.equal((await signedOutPage.locator("body").innerText()).includes("PRIVATE TEST NAME"), false);
    assert.equal(await signedOutPage.evaluate(() => authStorage.blocked), true);
    assert.equal(await signedOutPage.evaluate(() => offlineDeviceApi.read(deviceStorage)), null);
    await signedOut.close(); results.push("offline sign-out clears session and prevents private data reopening");

    for (const key of ["gps", "lvto", "cold"]) {
      if (key === "cold") {
        const coldContext = await context(); const coldPage = await coldContext.newPage();
        await coldPage.goto(`${base}/?preview&view=cold`);
        const first = coldPage.locator('#coldView [data-gps-item="first"]');
        await first.check();
        const reference = coldPage.locator("#coldView .checklist-item-reference").first();
        assert.equal(await reference.getAttribute("open"), null);
        await reference.locator("summary").click();
        assert.equal(await reference.locator("p").first().isVisible(), true);
        assert.equal(await first.isChecked(), true);
        await coldPage.locator('#coldView [data-gps-row="first"] summary').click();
        await coldPage.locator('#coldView [data-gps-mark-not-applicable="first"]').click();
        assert.equal(await coldPage.locator('#coldView [data-gps-na-status]').innerText(), "1 N/A");
        assert.equal(await reference.isVisible(), false);
        await coldPage.reload();
        await coldPage.locator('#coldView [data-gps-restore-item="first"]').waitFor({state:"attached"});
        await coldPage.locator('#coldView .gps-na-summary > summary').click();
        await coldPage.locator('#coldView [data-gps-restore-item="first"]').click();
        assert.equal(await first.isChecked(), false);
        await coldPage.locator('#coldSectionsControl > summary').click();
        await coldPage.locator('#coldView [data-gps-visibility="preparation"]').uncheck();
        assert.equal(await coldPage.locator('#coldHiddenStatus').innerText(), "1 section hidden");
        assert.equal(await coldPage.locator('#coldHiddenStatus').getAttribute('data-severity'), "red");
        coldPage.once('dialog', dialog=>dialog.accept());
        await coldPage.locator('#coldResetButton').click();
        assert.equal(await coldPage.locator('#coldView [data-gps-visibility="preparation"]').isChecked(), true);
        await first.check();
        await coldPage.evaluate(() => {
          const key = OpsDeckColdChecklist.storageKey('progress','local-preview');
          const state = JSON.parse(localStorage.getItem(key));
          state.updatedAt = new Date(Date.now() - OpsDeckColdChecklist.INACTIVITY_TIMEOUT_MS - 1000).toISOString();
          localStorage.setItem(key,JSON.stringify(state));
        });
        await coldPage.reload();
        await first.waitFor();
        assert.equal(await first.isChecked(), false);
        assert.equal(await coldPage.locator('#coldExpiryNotice').isVisible(), true);
        await coldContext.close();
        results.push("cold: references, N/A restoration, section warnings, full reset and six-hour expiry");
        continue;
      }
      const ageContext = await context(); const page = await ageContext.newPage();
      await page.goto(`${base}/?preview&view=${key}`);
      const action = page.locator(key === "gps" ? '[data-gps-item="first"]' : '[data-lvto-check="action"]');
      await action.check();
      if (key === "lvto") {
        await page.locator('[data-lvto-field="entered"]').fill("200");
        await page.locator('[data-lvto-decision][data-lvto-option="no"]').click();
      }
      const otherKey = key === "gps" ? "lvto" : "gps";
      const otherProgress = JSON.stringify({ unaffected: true });
      await page.evaluate(({ key, otherKey, otherProgress }) => {
        const core = key === "gps" ? OpsDeckGpsChecklist : OpsDeckLvtoChecklist;
        const storageKey = core.storageKey("progress", "local-preview");
        const state = JSON.parse(localStorage.getItem(storageKey));
        state.updatedAt = new Date(Date.now() - core.INACTIVITY_TIMEOUT_MS - 1000).toISOString();
        localStorage.setItem(storageKey, JSON.stringify(state));
        const otherCore = otherKey === "gps" ? OpsDeckGpsChecklist : OpsDeckLvtoChecklist;
        localStorage.setItem(otherCore.storageKey("progress", "local-preview"), otherProgress);
      }, { key, otherKey, otherProgress });
      // No wall-clock timer may silently clear the currently displayed procedure.
      assert.equal(await action.isChecked(), true);
      await page.locator(`#${key}BackToChecks`).click();
      await page.locator(key === "gps" ? "#openGpsButton" : "#openLvtoButton").click();
      assert.equal(await action.isChecked(), false);
      assert.equal(await page.locator(`#${key}ExpiryNotice`).isVisible(), true);
      const state = await page.evaluate(key => {
        const core = key === "gps" ? OpsDeckGpsChecklist : OpsDeckLvtoChecklist;
        return JSON.parse(localStorage.getItem(core.storageKey("progress", "local-preview")));
      }, key);
      assert.deepEqual(state.completedIds, []);
      assert.deepEqual(state.hiddenSectionIds, []);
      if (key === "gps") assert.deepEqual(state.notApplicableIds, []);
      else { assert.deepEqual(state.values, {}); assert.deepEqual(state.decisions, {}); }
      assert.equal(await page.evaluate(otherKey => {
        const core = otherKey === "gps" ? OpsDeckGpsChecklist : OpsDeckLvtoChecklist;
        return localStorage.getItem(core.storageKey("progress", "local-preview"));
      }, otherKey), otherProgress);
      await page.reload();
      assert.equal(await page.locator(`#${key}ExpiryNotice`).isVisible(), true);
      await action.check();
      assert.equal(await page.locator(`#${key}ExpiryNotice`).isVisible(), false);
      await ageContext.close();
      results.push(`${key}: full six-hour reset on return, independent progress and persistent notice`);
    }

    const fdpAgeContext = await context(); const agePage = await fdpAgeContext.newPage();
    await agePage.goto(`${base}/?preview&view=ftl`);
    assert.equal(await agePage.evaluate(() => calculatorDataAge.firstEntryAt), null);
    assert.equal(await agePage.locator('#ftlDataAgeWarning').isVisible(), false);
    await agePage.locator('.crew-limit-duty-start').first().fill("08:00");
    const enteredAt = await agePage.evaluate(() => calculatorDataAge.firstEntryAt);
    assert.ok(enteredAt);
    assert.equal(await agePage.locator('#ftlDataAgeWarning').isVisible(), false);
    await agePage.locator('.crew-limit-max-hours').first().selectOption("13");
    assert.equal(await agePage.evaluate(() => calculatorDataAge.firstEntryAt), enteredAt);
    await agePage.reload();
    assert.equal(await agePage.evaluate(() => calculatorDataAge.firstEntryAt), enteredAt);
    await agePage.evaluate(() => {
      const state = serializeCalculatorState();
      state.dataAge = { firstEntryAt: new Date(Date.now() - OpsDeckLtot.DATA_AGE_WARNING_MS - 1000).toISOString(), warningDismissed: false };
      applyCalculatorState(state); saveCalculatorEnvelope();
    });
    assert.equal(await agePage.locator('#ftlDataAgeWarning').isVisible(), true);
    const ageBeforeDismiss = await agePage.evaluate(() => calculatorDataAge.firstEntryAt);
    await agePage.locator('#ftlDataAgeDismissButton').click();
    assert.equal(await agePage.locator('#ftlDataAgeWarning').isVisible(), false);
    assert.equal(await agePage.evaluate(() => loadCalculatorEnvelope().state.dataAge.warningDismissed), true);
    assert.equal(await agePage.locator('.crew-limit-duty-start').first().inputValue(), "08:00");
    await agePage.reload();
    assert.equal(await agePage.locator('#ftlDataAgeWarning').isVisible(), false,
      JSON.stringify(await agePage.evaluate(() => ({ current: calculatorDataAge, saved: loadCalculatorEnvelope().state.dataAge }))));
    assert.equal(await agePage.evaluate(() => calculatorDataAge.firstEntryAt), ageBeforeDismiss);
    assert.equal(await agePage.evaluate(() => calculatorDataAge.warningDismissed), true);
    agePage.once('dialog', dialog => dialog.accept());
    await agePage.locator('#clearFtlButton').click();
    assert.equal(await agePage.evaluate(() => calculatorDataAge.firstEntryAt), null);
    assert.equal(await agePage.evaluate(() => calculatorDataAge.warningDismissed), false);
    await agePage.locator('.crew-limit-duty-start').first().fill("09:00");
    assert.notEqual(await agePage.evaluate(() => calculatorDataAge.firstEntryAt), ageBeforeDismiss);

    await agePage.evaluate(() => {
      calculatorDataAge = { firstEntryAt: new Date(Date.now() - OpsDeckLtot.DATA_EXPIRY_MS + 60000).toISOString(), warningDismissed: true };
      saveCalculatorEnvelope();
    });
    await agePage.reload();
    assert.equal(await agePage.locator('.crew-limit-duty-start').first().inputValue(), "09:00");
    await agePage.evaluate(() => {
      calculatorDataAge.firstEntryAt = new Date(Date.now() - OpsDeckLtot.DATA_EXPIRY_MS - 1000).toISOString();
      document.dispatchEvent(new Event("visibilitychange"));
    });
    assert.equal(await agePage.locator('.crew-limit-duty-start').first().inputValue(), "");
    assert.equal(await agePage.locator('#ftlExpiryNotice').isVisible(), true);
    assert.equal(await agePage.locator('#latestOnChocks').innerText(), "--:--Z");
    assert.equal(await agePage.evaluate(() => loadCalculatorEnvelope().dirty), true);
    await agePage.reload();
    assert.equal(await agePage.locator('.crew-limit-duty-start').first().inputValue(), "");
    await agePage.locator('.crew-limit-duty-start').first().fill("10:00");
    assert.equal(await agePage.locator('#ftlExpiryNotice').isVisible(), false);
    await agePage.evaluate(() => {
      const state = serializeCalculatorState();
      delete state.dataAge;
      state.crewLimits[0].dutyDate = "2026-01-01";
      deviceStorage.setItem(CALCULATOR_STORAGE_KEY, JSON.stringify({ state, dirty: false, baseUpdatedAt: new Date().toISOString() }));
    });
    await agePage.reload();
    assert.equal(await agePage.locator('.crew-limit-duty-start').first().inputValue(), "");
    assert.equal(await agePage.locator('#ftlExpiryNotice').isVisible(), true);
    await fdpAgeContext.close();
    results.push("FDP: first-entry clock, 15-hour dismissal, 72-hour expiry on reopen/return and legacy-duty migration");

    for (const [name, viewport] of [["ipad-landscape", { width: 1194, height: 834 }], ["ipad-portrait", { width: 834, height: 1194 }], ["ipad-split", { width: 507, height: 834 }], ["iphone", { width: 390, height: 844 }]]) {
      for (const colorScheme of ["light", "dark"]) {
        const warningContext = await context({ viewport, colorScheme });
        const warningPage = await warningContext.newPage();
        for (const view of ["ftl", "gps", "lvto"]) {
          await warningPage.goto(`${base}/?preview&view=${view}`);
          if (view === "ftl") {
            await warningPage.evaluate(() => {
              const state = serializeCalculatorState();
              state.crewLimits[0].dutyStart = "08:00";
              state.dataAge = { firstEntryAt: new Date(Date.now() - OpsDeckLtot.DATA_AGE_WARNING_MS - 1000).toISOString(), warningDismissed: false };
              applyCalculatorState(state);
            });
          } else {
            await warningPage.locator(view === "gps" ? '[data-gps-item="first"]' : '[data-lvto-check="action"]').check();
            await warningPage.evaluate(view => {
              const core = view === "gps" ? OpsDeckGpsChecklist : OpsDeckLvtoChecklist;
              const key = core.storageKey("progress", "local-preview");
              const state = JSON.parse(localStorage.getItem(key));
              state.updatedAt = new Date(Date.now() - core.INACTIVITY_TIMEOUT_MS - 1000).toISOString();
              localStorage.setItem(key, JSON.stringify(state));
              (view === "gps" ? OpsDeckGpsUi : OpsDeckLvtoUi).resume();
            }, view);
          }
          assert.equal(await warningPage.locator(view === "ftl" ? '#ftlDataAgeWarning' : `#${view}ExpiryNotice`).isVisible(), true);
          assert.ok(await warningPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
          await warningPage.evaluate(fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8"));
          const violations = await warningPage.evaluate(async () => (await axe.run(document, {
            runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] },
          })).violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) })));
          assert.deepEqual(violations, [], `${name} ${colorScheme} ${view}: warning accessibility`);
          await warningPage.screenshot({ path: path.join(output, `${name}-${colorScheme}-${view}-age-notice.png`), fullPage: true });
          results.push(`${name} ${colorScheme}: ${view} age notice layout and accessibility`);
        }
        await warningContext.close();
      }
    }

    for (const key of ["gps", "lvto", "cold"]) {
      const c = await context(); const page = await c.newPage();
      await page.goto(`${base}/?preview&view=${key}`);
      await page.locator(key === "lvto" ? "[data-lvto-check]" : `#${key}View [data-gps-item]`).first().waitFor();
      const bytes = Buffer.from("%PDF-1.4\nSynthetic private checklist backup\n%%EOF\n");
      const digest = Buffer.from(await webcrypto.subtle.digest("SHA-256", bytes)).toString("hex");
      const pdf = { checklist_key: key === "cold" ? "cold-weather" : key, content_sha256: fixtures[key].content_sha256,
        pdf_sha256: digest, filename: `OpsDeck-${key}-test.pdf`, pdf_base64: bytes.toString("base64") };
      await page.evaluate(async ({ key, pdf, source }) => {
        const ui = key === "gps" ? OpsDeckGpsUi : key === "cold" ? OpsDeckColdUi : OpsDeckLvtoUi;
        ui.setContext(null);
        await OpsDeckChecklistBackup.prepare(localStorage, "pdf-test-owner", pdf.checklist_key, source.content_sha256, async () => pdf);
        Object.defineProperty(navigator, "onLine", { get: () => false, configurable: true });
        // The source itself must also be prepared for offline reopening.
        const core = key === "gps" ? OpsDeckGpsChecklist : key === "cold" ? OpsDeckColdChecklist : OpsDeckLvtoChecklist;
        localStorage.setItem(core.storageKey("policy", "pdf-test-owner"), JSON.stringify({ ...source, userId: "pdf-test-owner" }));
        ui.setContext("pdf-test-owner", async () => source);
        await ui.load();
      }, { key, pdf, source: fixtures[key] });
      const button = page.locator(`#${key}DownloadButton`);
      await button.waitFor();
      assert.equal(await button.isEnabled(), true);
      const downloadPromise = page.waitForEvent("download");
      await button.click();
      const download = await downloadPromise;
      assert.deepEqual(fs.readFileSync(await download.path()), bytes);
      await page.evaluate(key => {
        (key === "gps" ? OpsDeckGpsUi : key === "cold" ? OpsDeckColdUi : OpsDeckLvtoUi).forget();
      }, key);
      assert.equal(await page.evaluate(key => localStorage.getItem(OpsDeckChecklistBackup.storageKey("pdf-test-owner", key === "cold" ? "cold-weather" : key)), key), null);
      await c.close(); results.push(`${key}: verified PDF downloads offline and is removed on sign-out`);
    }

    const referenceContext = await context(); const referencePage = await referenceContext.newPage();
    await referencePage.goto(`${base}/?preview&view=checks`);
    await prepareReference(referencePage);
    assert.equal(await referencePage.locator(".reference-pdf-card[href^='blob:']").count(), references.length);
    // All PDFs are present, but this context deliberately has no offline shell.
    assert.equal(await referencePage.locator(".briefing-sheets .tool-unprepared").count(), references.length);
    await referenceContext.addInitScript(() => Object.defineProperty(navigator, "onLine", { get: () => false, configurable: true }));
    await referencePage.reload(); await prepareReference(referencePage, true);
    assert.equal(await referencePage.evaluate(() => window.referenceLoadCalls), 0);
    for (const { descriptor, record } of references) {
      const link = referencePage.locator(`#${descriptor.id}OpenLink`);
      const bytes = await link.evaluate(async el => Array.from(new Uint8Array(await window.referenceBlobs[el.href].arrayBuffer())));
      assert.deepEqual(Buffer.from(bytes), Buffer.from(record.pdf_base64, "base64"));
      assert.equal(await link.getAttribute("download"), null);
      const newScreen = referenceContext.waitForEvent("page");
      await link.locator("strong").click();
      const pdfScreen = await newScreen;
      // Headless engines cannot render native PDFs. Assert handoff, not viewer rendering.
      assert.notEqual(pdfScreen, referencePage);
      await pdfScreen.close();
      results.push(`${descriptor.key}: exact saved PDF bytes reopened offline, new-screen handoff`);
    }
    referencePage.once("dialog", dialog => dialog.accept());
    await referencePage.evaluate(() => signOut());
    assert.equal(await referencePage.locator(".briefing-sheets [href]").count(), 0);
    assert.deepEqual(await referencePage.evaluate(() => Promise.all(briefingSheets.map(sheet => sheet.ready("local-preview")))), references.map(() => false));
    await referenceContext.close();
    results.push("sign-out removes all saved briefing sheets and their links");

    const auditContext = await context({ viewport: { width: 834, height: 1194 } });
    const auditPage = await auditContext.newPage();
    await auditPage.goto(`${base}/?preview`); await populatedJumpseat(auditPage, true);
    assert.deepEqual(await auditPage.evaluate(() => ({ flight: elements.flightNumber.maxLength, airport: elements.routeFrom.maxLength,
      person: getStaffInputs()[0].maxLength, notes: elements.notes.maxLength, seats: elements.availableSeats.max })),
      { flight: 20, airport: 12, person: 200, notes: 10000, seats: "99" });
    await auditPage.evaluate(() => {
      elements.flightNumber.value = "A".repeat(21);
      window.formAcceptedOversize = validateRequestForm();
    });
    assert.equal(await auditPage.evaluate(() => window.formAcceptedOversize), false);
    results.push("Jumpseat entry uses shared field limits and rejects programmatically oversized values");

    await auditPage.goto(`${base}/?preview&view=gps`);
    await auditPage.locator('[data-gps-item="first"]').check();
    const beforePreparation = await auditPage.evaluate(() => window.OpsDeckGpsChecklist.readSaved(deviceStorage, "progress", deviceStorage.owner));
    await auditPage.evaluate(() => openSettings());
    await auditPage.locator("#checkOfflineButton").click();
    await auditPage.locator("#offlineReadinessList").waitFor();
    assert.equal(await auditPage.locator("#offlineReadinessList li").count(), 12);
    assert.match(await auditPage.locator("#deviceReadinessStatus").innerText(), /not prepared/);
    assert.deepEqual(await auditPage.evaluate(() => window.OpsDeckGpsChecklist.readSaved(deviceStorage, "progress", deviceStorage.owner)), beforePreparation);
    await auditPage.locator("#sourceRevisions summary").click();
    assert.match(await auditPage.locator("#sourceRevisionList").innerText(), /Test revision/);
    assert.match(await auditPage.locator("#sourceRevisionList").innerText(), /No verified saved copy/);
    await auditPage.screenshot({ path: path.join(output, "source-revisions-ipad.png"), fullPage: true });
    results.push("offline preparation reports missing copies, preserves ticks and exposes saved source revisions separately");

    await prepareReference(auditPage);
    await auditPage.evaluate(async ({ fixtures, record }) => {
      const owner = deviceStorage.owner;
      for (const [ui, key] of [[window.OpsDeckGpsUi, "gps"], [window.OpsDeckLvtoUi, "lvto"], [window.OpsDeckColdUi, "cold"]]) {
        ui.setContext(owner, async () => fixtures[key]);
        await ui.load();
        const fixture = fixtures[key];
        const backupKey = key === "cold" ? "cold-weather" : key;
        await window.OpsDeckChecklistBackup.prepare(deviceStorage, owner, backupKey, fixture.content_sha256,
          async () => ({ ...record, checklist_key: backupKey, content_sha256: fixture.content_sha256 }));
      }
      const configurations = ["LI-I", "LI-R-1-300", "LI-R-2-160", "LI-S-1-300", "LI-S-2-160", "DRY-I", "DRY-R", "DRY-S-1", "NSW-I", "NSW-R", "NSW-S-1", "WET-I-UP", "WET-R-UNSECURED", "WET-R-NOUPRIGHT", "WET-S"];
      const mapping = [{ code: "TST", aliases: [], description: "Synthetic test", appearsOn: ["NOTOC"], expectation: "REQUIRED",
        conditions: "Synthetic", crewAction: "Synthetic", source: { document: "Synthetic source", section: "Test", revision: "Test" }, verificationStatus: "VERIFIED_CURRENT_MANUAL" }];
      const mobility = { policy_version: "synthetic", decision_branches: configurations.map(id => ({ id, battery_type: "TEST", configuration: "INSTALLED", status: "TEST", result_if_consistent: "Synthetic", conditions: [], location: ["HOLD"], notoc: { required: true }, sources: [{ evidence_class: "INTERNAL_BA", document: "Synthetic", section: "Test" }] })) };
      await notocPolicyStore.save(deviceStorage, owner, { policy_version: "Synthetic test revision", mapping, mapping_sha256: await notocPolicyStore.digest(mapping),
        mobility_policy: mobility, mobility_policy_sha256: await notocPolicyStore.digest(mobility) });
      // Shell availability is isolated here; the real service-worker path is tested below.
      checkOfflineShell = async () => true;
      await checkOfflineReadiness();
    }, { fixtures, record: references.find(({ descriptor }) => descriptor.key === "go-around").record });
    assert.deepEqual(await auditPage.locator("#offlineReadinessList strong").allTextContents(), Array(12).fill("Prepared"));
    assert.equal(await auditPage.locator(".checks-action-card .tool-prepared").count(), 8);
    await auditPage.evaluate(() => setActiveTool("checks"));
    for (const [name, viewport] of [["ipad-portrait", { width: 834, height: 1194 }], ["ipad-landscape", { width: 1194, height: 834 }], ["iphone", { width: 390, height: 844 }]]) {
      await auditPage.setViewportSize(viewport);
      await auditPage.screenshot({ path: path.join(output, `${name}-prepared-tools.png`), fullPage: true });
    }
    await auditPage.setViewportSize({ width: 834, height: 1194 });
    await auditPage.evaluate(() => openSettings());
    assert.match(await auditPage.locator("#sourceRevisionList").innerText(), /DRAFT 09 \(file v9\.1\)/);
    assert.match(await auditPage.locator("#sourceRevisionList").innerText(), /REV 10 \(file v10\.1\)/);
    assert.equal(await auditPage.evaluate(() => new Set(Array.from(document.querySelectorAll(".checks-action-card .tool-prepared"),
      el => getComputedStyle(el).color)).size), 1);
    for (const { descriptor } of references) {
      await auditPage.evaluate(async key => {
        OpsDeckChecklistBackup.forget(deviceStorage, deviceStorage.owner, key);
        await checkOfflineReadiness();
      }, descriptor.key);
      assert.equal(await auditPage.locator(`#${descriptor.id}PdfStatus`).textContent(), "Not prepared for offline use");
      assert.equal(await auditPage.locator(".briefing-sheets .tool-prepared").count(), references.length - 1);
      assert.match(await auditPage.locator("#deviceReadinessStatus").innerText(), /not prepared/);
      await auditPage.evaluate(async key => {
        await briefingSheets.find(sheet => sheet.descriptor.key === key).prepareOffline();
        await checkOfflineReadiness();
      }, descriptor.key);
      assert.equal(await auditPage.locator(".briefing-sheets .tool-prepared").count(), references.length);
    }
    results.push("briefing statuses match other Tools and distinguish a missing copy from a verified file");
    assert.match(await auditPage.locator("#deviceReadinessStatus").innerText(), /Prepared · verified .*Z/);
    await auditPage.evaluate(() => {
      const hash = window.OpsDeckGpsChecklist.readSaved(deviceStorage, "policy", deviceStorage.owner).content_sha256;
      window.OpsDeckChecklistBackup.forget(deviceStorage, deviceStorage.owner, "gps");
      window.removedGpsHash = hash;
    });
    await auditPage.evaluate(() => checkOfflineReadiness());
    assert.equal(await auditPage.locator("#openGpsButton .tool-offline-status").innerText(), "Not prepared for offline use");
    assert.match(await auditPage.locator("#deviceReadinessStatus").innerText(), /not prepared/);
    results.push("offline readiness verifies every saved source/PDF and withdraws Prepared when a required copy is missing");

    await auditPage.goto(`${base}/?preview&view=ftl`);
    await auditPage.evaluate(async () => {
      setSignedInState({ id: "11111111-1111-4111-8111-111111111111", email: "synthetic@example.test" });
      const state = serializeCalculatorState();
      state.crewLimits[0].dutyDate = todayIso(); state.crewLimits[0].dutyStart = "08:00";
      state.crewLimits[0].maximumFdp = { hours: "13", minutes: "0" };
      applyCalculatorState(state);
      calculatorLocalDirty = true; calculatorLocalModifiedAt = new Date().toISOString();
      window.cloudCalculatorFixture = JSON.parse(JSON.stringify(state));
      window.cloudCalculatorFixture.crewLimits[0].dutyStart = "09:00";
      showRequestConflict(requests, requests, "2026-12-13T10:00:00.000Z");
      await handleCalculatorCloudConflict({ state: window.cloudCalculatorFixture, updated_at: "2026-12-13T10:00:00.000Z" });
    });
    assert.equal(await auditPage.locator("#requestConflictDialog").isVisible(), true);
    assert.equal(await auditPage.locator("#calculatorConflictDialog").isVisible(), false);
    await auditPage.locator("#useCloudConflictButton").click();
    assert.equal(await auditPage.locator("#calculatorConflictDialog").isVisible(), true);
    assert.match(await auditPage.locator("#calculatorConflictCopies").innerText(), /08:00Z/);
    assert.match(await auditPage.locator("#calculatorConflictCopies").innerText(), /09:00Z/);
    const comparisonDownload = auditPage.waitForEvent("download");
    await auditPage.locator("#downloadCalculatorCopiesButton").click();
    const comparisonFile = await comparisonDownload;
    const comparison = JSON.parse(fs.readFileSync(await comparisonFile.path(), "utf8"));
    assert.equal(comparison.format, "opsdeck-calculator-comparison");
    assert.equal(comparison.jumpseatRequests, undefined);
    for (const [name, viewport] of [["ipad", { width: 834, height: 1194 }], ["iphone", { width: 390, height: 844 }]]) {
      await auditPage.setViewportSize(viewport);
      await auditPage.evaluate(fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8"));
      assert.deepEqual(await auditPage.evaluate(async () => (await axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] } })).violations.map(v => v.id)), []);
      assert.equal(await auditPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
      await auditPage.screenshot({ path: path.join(output, `calculator-conflict-${name}.png`), fullPage: true });
    }
    await auditPage.locator("#laterCalculatorConflictButton").click();
    await auditPage.evaluate(() => openSettings());
    await auditPage.locator("#reviewCalculatorConflictButton").click();
    assert.equal(await auditPage.locator("#calculatorConflictDialog").isVisible(), true);
    await auditPage.evaluate(async () => {
      const original = supabaseClient.from.bind(supabaseClient);
      supabaseClient.from = table => table !== "opsdeck_calculator_state" ? original(table) : ({
        select() { return this; }, eq() { return this; }, async maybeSingle() {
          return { data: { state: window.cloudCalculatorFixture, updated_at: new Date().toISOString() }, error: null };
        },
      });
      await loadCloudCalculatorState({ forceCloud: true });
      supabaseClient.from = original;
    });
    assert.equal(await auditPage.evaluate(() => pendingCalculatorConflict), null);
    assert.equal(await auditPage.evaluate(() => calculatorCloudLoaded), true);
    await auditPage.evaluate(() => handleCalculatorCloudConflict({ state: window.cloudCalculatorFixture, updated_at: new Date().toISOString() }));
    await auditPage.evaluate(() => { startOfflineMode("Offline", true); });
    assert.equal(await auditPage.locator("#calculatorConflictDialog").isVisible(), false);
    results.push("calculator conflicts compare report times, export only calculator copies, remain reviewable and close safely offline");
    await auditContext.close();

    const offline = await browser.newContext(); const offlinePage = await offline.newPage();
    await offlinePage.goto(`${base}/?preview&view=gps`);
    await offlinePage.locator('[data-gps-item="first"]').check();
    await offlinePage.evaluate(async () => {
      await navigator.serviceWorker.register("./service-worker.js");
      await Promise.race([navigator.serviceWorker.ready, new Promise((resolve, reject) => setTimeout(() => reject(new Error("Offline shell installation did not complete")), 15000))]);
    });
    await offlinePage.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    await offlinePage.evaluate(async () => watchAppUpdate(await navigator.serviceWorker.getRegistration()));
    await offlinePage.evaluate(() => openSettings());
    await offlinePage.locator("#checkAppUpdateButton").click();
    await offlinePage.waitForFunction(() => document.querySelector("#appUpdateStatus").textContent.includes("up to date"));
    nextWorker = true;
    await offlinePage.locator("#checkAppUpdateButton").click();
    await offlinePage.waitForFunction(async () => Boolean((await navigator.serviceWorker.getRegistration()).waiting));
    await offlinePage.locator("#appUpdateReloadButton").waitFor();
    await offlinePage.evaluate(() => setActiveTool("gps"));
    assert.equal(await offlinePage.locator('[data-gps-item="first"]').isChecked(), true);
    offlinePage.once("dialog", (dialog) => dialog.accept());
    await offlinePage.locator("#appUpdateReloadButton").click();
    await offlinePage.waitForFunction(async () => !(await navigator.serviceWorker.getRegistration()).waiting);
    results.push("Settings checks the live release and downloads a verified update; deliberate activation preserves checklist progress");
    await prepareReference(offlinePage);
    assert.equal(await offlinePage.locator(".briefing-sheets .tool-prepared").count(), references.length);
    networkBlocked = true;
    await offlinePage.reload();
    await offlinePage.locator('[data-gps-item="first"]').waitFor();
    assert.equal(await offlinePage.locator('[data-gps-item="first"]').isChecked(), true);
    // Stop the origin itself: this also avoids WebKit's emulated-offline navigation error.
    await new Promise((resolve) => server.close(resolve));
    await offlinePage.reload();
    assert.equal(await offlinePage.locator('[data-gps-item="first"]').isChecked(), true);
    await prepareReference(offlinePage, true);
    assert.equal(await offlinePage.evaluate(() => window.referenceLoadCalls), 0);
    assert.equal(await offlinePage.locator(".briefing-sheets .tool-prepared").count(), references.length);
    results.push("real offline shell: all saved briefing sheets verify after reopening with the server stopped");
    await offlinePage.evaluate(() => {
      const key = OpsDeckGpsChecklist.storageKey("progress", "local-preview");
      const state = JSON.parse(localStorage.getItem(key));
      state.updatedAt = new Date(Date.now() - OpsDeckGpsChecklist.INACTIVITY_TIMEOUT_MS - 1000).toISOString();
      localStorage.setItem(key, JSON.stringify(state));
    });
    await offlinePage.reload();
    assert.equal(await offlinePage.locator('[data-gps-item="first"]').isChecked(), false);
    assert.equal(await offlinePage.locator('#gpsExpiryNotice').isVisible(), true);
    await offline.close(); networkBlocked = false;
    results.push("real service worker: blocked Wi-Fi preserves recent progress; expired progress resets offline with cached guidance");
    console.log(JSON.stringify({ passed: results.length, checks: results }, null, 2));
    fs.writeFileSync(path.join(output, "browser-results.json"), JSON.stringify(results, null, 2));
  } finally { await browser.close(); await new Promise((resolve) => server.close(resolve)); }
})().catch((error) => { console.error(error); process.exitCode = 1; });

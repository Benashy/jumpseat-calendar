(function attachPdfReference(globalScope) {
  "use strict";

  const RTO = Object.freeze({
    key: "rto",
    id: "rto",
    label: "Rejected take-off PDF",
    revision: "DRAFT 09 (file v9.1) · 15 December 2026",
    sha256: "5c89c2cc29d6c47914adeeaf8691d9f4fc007f63b8fb8f29ede931c4877ffb63",
    filename: "A320neo_Rejected_Takeoff_Brief_v9.1.pdf",
  });
  const EFATO = Object.freeze({
    key: "efato",
    id: "efato",
    label: "Engine failure after take-off PDF",
    revision: "REV 10 (file v10.1) · 14 December 2026",
    sha256: "c21d87dd48b8d084e57b3f720203e55431510a48168ea282e53238da4d47dfbb",
    filename: "A320neo_Engine_Failure_After_Takeoff_Brief_v10.1.pdf",
  });
  const GO_AROUND = Object.freeze({
    key: "go-around",
    id: "goAround",
    label: "Go-around reference PDF",
    revision: "Version 8 · 13 December 2026",
    sha256: "5bcb03df7afd780b549c8c793ee1fc5e344e7e9f032d6468dd85ca1b35e7c358",
    filename: "A320neo_Go_Around_Cruise_Brief_v8.pdf",
  });

  function mount({ storage, descriptor = GO_AROUND, backup = globalScope.OpsDeckChecklistBackup }) {
    const open = globalScope.document.querySelector(`#${descriptor.id}OpenLink`);
    const status = globalScope.document.querySelector(`#${descriptor.id}PdfStatus`);
    const disk = storage.getPersistedItem ? { getItem: storage.getPersistedItem } : storage;
    let owner = null;
    let loader = null;
    let generation = 0;
    let pending = null;
    let loaderRevision = 0;
    let objectUrl = null;
    let activeRecord = null;

    const matches = (record) => record?.pdf_sha256 === descriptor.sha256 && record.filename === descriptor.filename;
    function clearLinks() {
      if (objectUrl) globalScope.URL.revokeObjectURL(objectUrl);
      objectUrl = null;
      activeRecord = null;
      status.className = "";
      status.title = "";
      open.removeAttribute("href");
      open.setAttribute("aria-disabled", "true");
      open.setAttribute("tabindex", "-1");
    }
    async function ready(userId = owner) {
      if (!userId) return false;
      return matches(await backup.readSaved(disk, userId, descriptor.key, descriptor.sha256));
    }
    async function prepareOffline() {
      if (!objectUrl) return load();
      const userId = owner;
      const record = activeRecord;
      const token = generation;
      const current = () => token === generation && userId === owner;
      if (await ready(userId) || !current()) return;
      // Re-save the verified, open copy without requesting a second download.
      await backup.prepare(storage, userId, descriptor.key, descriptor.sha256, async () => record, current);
    }
    async function load() {
      if (objectUrl) return true;
      if (pending) return pending;
      if (!owner) { status.textContent = "Sign in online to prepare this PDF."; return false; }
      const userId = owner;
      const token = generation;
      const revision = loaderRevision;
      const recordLoader = loader;
      const current = () => token === generation && userId === owner;
      status.textContent = "Preparing PDF...";
      const task = (async () => {
        let record = await backup.readSaved(storage, userId, descriptor.key, descriptor.sha256);
        if (!current()) return false;
        if (!matches(record)) {
          record = await backup.prepare(storage, userId, descriptor.key, descriptor.sha256, recordLoader ? async (hash) => {
            const fetched = await recordLoader(hash);
            if (!matches(fetched)) throw new Error("Unapproved PDF revision");
            return fetched;
          } : null, current);
        }
        if (!current()) return false;
        if (!matches(record)) {
          status.textContent = "Open Tools online to prepare the PDF for this device.";
          return false;
        }
        const verified = await backup.verify(record, descriptor.key, descriptor.sha256, globalScope.crypto, globalScope.atob.bind(globalScope));
        if (!current()) return false;
        activeRecord = record;
        objectUrl = globalScope.URL.createObjectURL(new globalScope.Blob([verified.bytes], { type: "application/pdf" }));
        open.href = objectUrl;
        open.removeAttribute("aria-disabled");
        open.removeAttribute("tabindex");
        status.textContent = "Checking offline availability...";
        return true;
      })().catch(() => {
        if (current()) { clearLinks(); status.textContent = "PDF unavailable. Reconnect and try again."; }
        return false;
      });
      pending = task;
      try {
        const result = await task;
        if (pending === task) pending = null;
        // A replacement connection gets one fresh attempt, not the failed loader's result.
        if (!result && current() && revision !== loaderRevision) return load();
        return result;
      } finally { if (pending === task) pending = null; }
    }
    function setContext(userId, recordLoader = null) {
      const next = userId || null;
      if (next !== owner) {
        generation += 1;
        pending = null;
        clearLinks();
        owner = next;
      }
      if (loader !== recordLoader) loaderRevision += 1;
      loader = recordLoader;
      if (pending) return pending.then(() => load());
      return load();
    }
    function forget() {
      if (owner) backup.forget(storage, owner, descriptor.key);
      return setContext(null);
    }
    clearLinks();
    return { descriptor, status, setContext, load, prepareOffline, ready, forget, get available() { return Boolean(objectUrl); } };
  }

  const api = { RTO, EFATO, GO_AROUND, mount };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else globalScope.OpsDeckPdfReference = api;
})(typeof globalThis !== "undefined" ? globalThis : window);

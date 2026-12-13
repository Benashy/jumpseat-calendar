(function attachPdfReference(globalScope) {
  "use strict";

  const GO_AROUND = Object.freeze({
    key: "go-around",
    sha256: "5bcb03df7afd780b549c8c793ee1fc5e344e7e9f032d6468dd85ca1b35e7c358",
    filename: "A320neo_Go_Around_Cruise_Brief_v8.pdf",
  });

  function mount({ storage, descriptor = GO_AROUND, backup = globalScope.OpsDeckChecklistBackup }) {
    const open = globalScope.document.querySelector("#goAroundOpenLink");
    const download = globalScope.document.querySelector("#goAroundDownloadLink");
    const status = globalScope.document.querySelector("#goAroundPdfStatus");
    let owner = null;
    let loader = null;
    let generation = 0;
    let pending = null;
    let loaderRevision = 0;
    let objectUrl = null;

    const matches = (record) => record?.pdf_sha256 === descriptor.sha256 && record.filename === descriptor.filename;
    function clearLinks() {
      if (objectUrl) globalScope.URL.revokeObjectURL(objectUrl);
      objectUrl = null;
      for (const link of [open, download]) {
        link.removeAttribute("href");
        link.setAttribute("aria-disabled", "true");
        link.setAttribute("tabindex", "-1");
      }
    }
    async function ready(userId = owner) {
      if (!userId) return false;
      return matches(await backup.readSaved(storage, userId, descriptor.key, descriptor.sha256));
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
        const saved = await ready(userId);
        if (!current()) return false;
        objectUrl = globalScope.URL.createObjectURL(new globalScope.Blob([verified.bytes], { type: "application/pdf" }));
        for (const link of [open, download]) {
          link.href = objectUrl;
          link.removeAttribute("aria-disabled");
          link.removeAttribute("tabindex");
        }
        download.download = verified.filename;
        status.textContent = saved ? "Prepared for offline use." : "Available now. Offline copy could not be saved.";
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
    return { setContext, load, ready, forget };
  }

  const api = { GO_AROUND, mount };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else globalScope.OpsDeckPdfReference = api;
})(typeof globalThis !== "undefined" ? globalThis : window);

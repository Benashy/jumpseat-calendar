# OpsDeck 2.100: briefing sheets

The Tools screen presents five operational tools, then EFATO and Go-around brief.
Both references are personal PDFs, not company or manufacturer approvals. The
printed EFATO revision is 10; the approved binary is v10.1, not the earlier v10.
Their pinned SHA-256 digests are recorded in checklist-release.json.

## Local release checks

- 336 tests and offline shell integrity passed.
- Chromium and WebKit: 103 browser checks plus 6 session checks per engine.
  The local browser suite used the approved binaries via PRIVATE_EFATO_PDF and
  PRIVATE_REFERENCE_PDF. CI uses synthetic records only.
- Confirmed both links hand off to separate screens, with exact offline bytes,
  no forced download, and no remaining links or cached copies after sign-out.
- Checked individual PDF removal, missing shell, storage failure, same-owner
  retry and sign-out during a retry. The in-memory fallback does not qualify as
  a saved briefing sheet. Prepared captions use the same style for all tools.
- Built site with local test responses: signed in, closed the page, stopped the
  server and opened a new page in the same context offline. Both approved
  records matched and both links opened without contacting cloud services.
- Checked live private record digests against the manifest and EFATO visibility
  under the owner and a different simulated authenticated identity. No PDF
  binaries are included in source control or the public shell.

## Physical iPad acceptance

Update from Settings while online, prepare offline copies, and confirm the two
green captions. Close without signing out. Reopen in flight mode with Wi-Fi off,
open each sheet, check native viewer rendering and return to Tools.

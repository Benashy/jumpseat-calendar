# September Product Audit Implementation

## 13 December 2026: Approved Go-Around PDF Reference

Prepared release: v2.97, cloud-sync-149, offline cache v165.

- Ben's exact version 8 personal-reference PDF was received and its explicit approval checked in the source chat. The original, received copy and private database bytes share SHA-256 `5bcb03df7afd780b549c8c793ee1fc5e344e7e9f032d6468dd85ca1b35e7c358` (190,445 bytes). No PDF content, artwork or metadata was changed during integration.
- Tools follows the requested order: NOTOC, cold-weather operations, low-visibility take-off, GPS interference, RA Position Check, go-around reference. The last item opens/downloads the PDF, not an interactive checklist.
- Reuses the existing owner-readable PDF store without schema, grants or auth changes. The reference is pinned to the approved digest and filename, prepares a verified owner-specific offline copy, reports storage failure, and clears cached access/links on explicit sign-out. Owner and unrelated-identity reads were exercised against the database, and browser-role writes remain denied.
- Offline readiness includes the go-around PDF. Public website assets contain its descriptor only, never the PDF bytes or procedure text. Existing checklist payloads and PDF digests are unchanged.
- Verification: 307 unit tests, 83 product/UI browser checks plus 6 real-SDK offline-auth checks in each engine, with the approved private PDF used for local download comparisons. Synthetic PDF data is used in public CI. iPad landscape/portrait/split and iPhone light/night layouts were reviewed; physical iPad PDF handoff remains a device acceptance check.

The requested wider product audit follows integration and is recommendation-only. Do not silently implement its proposals or change approved procedure wording. The PDF remains Ben's personal reference; the source chat's software/effectivity limitations are not resolved by its inclusion in the app.

## 20 October 2026: Cold-Weather Practice Checklist

Prepared release: v2.93, cloud-sync-145, offline cache v161.

- Adds a private, owner-only Cold-weather operations tool, marked Under test in Tools and on the checklist. The six-phase draft has 17 manually acknowledged actions and expandable source locators beneath each item. No run-up, holdover-time or anti-ice calculation is added, and the unverified fuel-pump technique is not included.
- Reuses the GPS renderer with independent state, source validation and PDF keys. Ticks, N/A choices, visible section warnings, complete New checklist reset and six-hour inactivity reset follow the established behaviour. Reading a reference does not count as checklist interaction. Sign-out clears the active owner's source, progress and PDF.
- The matching two-page PDF is generated from the same private payload, with all actions and locators checked. Guidance, expanded references and the verified matching PDF work without the origin server after online preparation. Offline readiness now checks the additional checklist and PDF explicitly.
- Source limitation remains explicit: the reviewed FCOM full text is retained from the February issue; current aircraft/MSN filtering must be checked. OM A Revision 43 was unavailable. References preserve that distinction rather than claiming current-fleet approval. The ICT/ice-T photograph request remains separate from checklist content.
- Verification: 282 unit/regression tests, 78 browser checks in each engine, real-content iPad landscape/portrait/split-screen and iPhone light/night accessibility checks, actual offline reopening and byte-exact PDF download. Owner read, other-user denial, anonymous denial and authenticated write denial were exercised on the new live table. Existing GPS/LVTO source and PDF digests are unchanged.

Physical iPad acceptance and current-manual procedural validation remain Ben's practice checks. The under-test status is not operational approval. Publication and live-byte verification evidence is retained privately after deployment.

## 3 October 2026: Checklist and Calculator Age

Prepared release: v2.92, cloud-sync-144, offline cache v160.

- GPS and LVTO independently start a complete fresh checklist on opening/resume after six hours since the last deliberate checklist change. Ticks, N/A choices, hidden sections and LVTO values/decisions clear; cached guidance, matching PDFs and access are retained. An amber explanation survives reopening until the next deliberate change. No background timer silently clears an on-screen checklist.
- FDP/LTOT retain their inputs and show a dismissible amber caution 15 hours after the first entry. Further edits do not move that clock. Dismissal persists with the calculation and does not change any input or calculated limit. Reset clears inputs, timestamp and dismissal. Legacy saves without a first-entry timestamp start tracking on the next deliberate edit rather than receiving an invented age. Portable backups retain the optional metadata and older backups remain compatible.
- Verification: 278 unit/regression tests, exact CSP/offline-shell checks and 70 browser checks in each of Chromium and WebKit passed. Checks include notice visibility/dismissal, first-entry persistence, independent full checklist expiry, offline reopening with the real service worker, cached PDF downloads, storage failure and light/night iPad/iPhone notice layouts with automated accessibility checks. Visual inspection confirmed the new notices fit the iPad and iPhone layouts.
- Private procedure content, source/PDF digests, accepted launch appearance, authentication and Telegram are unchanged. Existing matching PDFs were verified against the release manifest; no procedure change requires a new PDF. Under test and the red F-G/S verification note remain.

Physical longer-interval acceptance and restricted BA Wi-Fi remain Ben's checks. The updated acceptance document distinguishes recent progress retained within six hours from visibly reset progress on a later reopening, and separates both from the retained FDP/LTOT inputs and their 15-hour caution. Publication evidence is retained privately after the test-gated deployment and live-byte checks.

## 3 October 2026: Audit Completion

Published: v2.91, cloud-sync-143, offline cache v159. The main audit release was v2.90; v2.91 aligns the RA shortcut wording. Accepted launch appearance unchanged. The focused v2.89 GPS warning renderer, source validation and regression tests have been reconciled into this checkout.

New work in this pass:

- Private PDF backups are automatically verified and cached when a checklist opens online. Matching saved PDFs can be downloaded offline. Owner changes, source changes and late responses cannot cross the account/revision boundary. Explicit sign-out clears active-owner checklist progress and PDF copies as well as guidance.
- A discreet Previous checklist restored label appears for non-empty restored progress and disappears on the next deliberate edit. New checklist remains the only complete reset.
- Offline readiness checks include both private PDF copies. Storage failures do not claim PDF persistence.
- Current GPS/LVTO private source and PDF digests match the release manifest. Operational wording and PDF content are unchanged; Under test and the pending F-G/S verification note remain.
- Live public registration is disabled and leaked-password protection is enabled, verified through the dashboard and security advisor. No paid upgrade or credential change.
- GitHub Pages now uses GitHub Actions, so publishing must wait for the validation job and its allow-listed artifact.

Verification: 263 unit/regression tests, exact CSP/shell checks and 43 browser checks in each of Chromium and WebKit passed, including real offline PDF downloads with byte comparison. Real-content layout checks passed 72 configurations in each engine with no overflow or automated accessibility findings. The pinned dependency lockfile installation and private source/PDF manifest check passed.

Publication completed at release commit `45d7a530834423ea724b631f682a1aa2bbaf4496`. Actions run `37117238832` passed validation and publication. All 34 distinct public files matched the tested local bytes on 3 October 2026; six excluded development/private-release paths returned 404, six anonymous private-data reads returned 401, and public registration remained disabled. The matching private GPS/LVTO checklist and PDF digests were verified separately. This evidence does not replace the remaining physical-device or operational checks.

The final v2.91 release at `3c86d96d8a812a0dfd3e86ebddd82f648921b825` passed Actions run `37118056477` and live byte/access checks on 3 October 2026.

The outstanding audit checks were reduced to physical-device acceptance, an actual backup restore and scheduled Telegram/snooze delivery. Following the 3 October results recorded below, the remaining required device checks are restricted BA Wi-Fi and overnight/longer reopening. Immediate offline access/PDF checks, all-green iPad readiness, actual FDP/LTOT backup restoration and ordinary Telegram/snooze delivery have passed. `USER-ACCEPTANCE-CHECKS.md` records the steps and expected results. Ben confirms VoiceOver and external-keyboard testing are outside his use. Browser results do not promise indefinite iPadOS storage retention or constitute independent aviation/SME approval.

Ben is handling the F-G/S question with a technical pilot, so it is removed from this task's outstanding list; the red source-verification warning is not removed. Hosting migration for framing headers and further code reorganisation are not necessary for this release and are removed from the active list. The lack of server-enforced framing headers remains an accepted, documented hosting limitation rather than a completed security control.

Final visual-review refinement: v2.91 changes the RA Tools shortcut from Expected to Estimated, matching the result wording. Calculation logic, launch behaviour and private checklist/PDF content remain unchanged.

### Physical acceptance and actual backup, 3 October 2026

Ben reported successful immediate iPad offline reopening, persistent GPS tick/untick changes, offline download/opening of both checklist PDFs, and retention of newer progress after reconnecting. Restricted BA Wi-Fi and longer-interval reopening remain untested in this exercise, although FDP/LTOT retention overnight has worked in his previous testing. App and calculators initially showed Not confirmed, but he subsequently reran readiness and confirmed every resource shows Prepared in green. The readiness device check passes; the exact cause of the earlier transient indication was not established. Current v159 shell-readiness checks passed online/offline in both isolated browser engines and correctly failed when an app asset was deliberately removed from the test cache.

The actual 11:58:32Z backup passed schema validation and isolated restore, re-export and close/reopen comparisons in Chromium and WebKit. The saved FDP/LTOT payload matched exactly. Its zero Jumpseat requests are consistent with export occurring before Ben created the TEST request, so a real populated-list restore is not proven by this file. No live account data was modified, and no external request occurred in the restore contexts. A private metadata-only test report is retained outside the public repository.

Read-only security rechecks at approximately 12:10Z confirmed public sign-up disabled, anonymous reads denied for all six private app tables, and published release/index/service-worker bytes matching v2.91. The security advisor returned only an informational notice for the server-only snooze table lacking client policies; direct grant inspection confirmed neither anonymous nor signed-in browser roles can select or insert there. This is intentional denial, not an exposed table. This limited recheck is not a penetration test or procedure approval.

The TEST request departs at 13:30Z. Ben confirmed that the original reminder arrived at the expected 75-minute-before-departure point, then confirmed the snoozed repeat arrived as expected approximately 15 minutes after his tap, and has deleted the temporary request. Both ordinary scheduled delivery and single-tap snooze are recorded as passed from his device report. No exact timestamp, independent delivery-log verification or rapid double-tap device test is claimed. Settings discoverability, backup terminology and readiness-panel scope are recorded as small UX proposals, not implemented changes. No application or private content/PDF change was made in this acceptance pass.

Ben subsequently approved independent six-hour GPS/LVTO inactivity resets and a separate 15-hour FDP/LTOT caution, implemented in v2.92 below. The suggested 24-hour FDP/LTOT wipe is not implemented. Longer-interval device acceptance now expects fresh checklist progress after six hours, while prepared guidance/PDFs and FDP/LTOT inputs remain available.

## Focused GPS release, 18 September 2026

v2.89 is now published independently at `6916f0f4c62ab3e5ed8532507ebfc90e0bf96dba` from `../jumpseat-gps-verification`. It adds standalone red pending-verification notes to the GPS renderer. The private GPS checklist and matching PDF were updated together; the FLS vertical-guidance statement now awaits BA/Airbus verification rather than implying permission. Under test remains.

Historical boundary: the product-audit frontend changes were parked separately from this release. They have now been reconciled for v2.90 as recorded above. The focused release passed 238 tests and 16 day/night responsive browser configurations; full offline reload passed in Chromium, with WebKit layout and cached-content restoration checked separately.

Private implementation evidence and the revised PDF are in the workspace `output/gps-verification-2026-09-18` directory. The canonical GPS backup PDF was also refreshed. No auth, permissions, launch logic or publishing-configuration change was included in this focused release.

## Historical parking note, 8 September 2026

Ben needs to leave and use the current app. Do not rush publication. Live release.json was checked again and remains v2.88 (cloud-sync-140, cache v156). The v2.89 frontend changes are saved locally, not committed, pushed or published. Backend least-privilege hardening and Telegram v13 are already live and verified.

Final browser runs passed 41 checks in Chromium and 41 in WebKit, including the expanded offline-readiness panel in both appearance modes, after fixing its night-mode contrast. Those test servers and browser processes have finished. The previous complete unit/regression run passed 252 tests; rerun it because one storage-probe test was added afterwards. No change to private operational wording or PDF content was made.

Resume with final unit/reliability checks, visual inspection of the final readiness screenshots, the metadata-only private-release validation script, public build verification and release review. Supabase dashboard permission and GitHub Pages source configuration remain unresolved. The GitHub settings browser was signed out; the Supabase dashboard navigation was denied and must not be bypassed. The official configure-pages action explicitly requires a token other than GITHUB_TOKEN for enablement, so do not assume that action can switch the repository settings with the workflow token. Resolve the supported deployment path before committing/publishing the test-gated workflow. Do not claim the account-registration/password settings or server-enforced framing protection are complete.

## Implemented

- LVTO completion includes the return decision, applicable conditional actions and the minimum needed for its computed display. Optional annotation fields remain optional. Material input changes invalidate their dependent acknowledgements, not unrelated actions. A short reason explains an incomplete state.
- Owner-scoped local storage and explicit offline sign-out replace the old unscoped private cache. Storage exceptions retain current inputs in memory and show a persistent warning instead of stopping startup or claiming a save.
- Cloud reads use current local state after awaiting a response and check the owner, session and request generation. Refresh cannot erase input typed while the response was pending. Existing cloud conflict handling remains.
- Verified complete offline shell, bounded network requests, no caching of block pages, selective cache cleanup and deliberate in-app update activation.
- Larger, higher-contrast Under test badges; modal focus containment and restoration; keyboard navigation for tabs; consistent settings spacing.
- Actual NOTOC digest verification, preserving the existing verified cached export. Private PDF digests match the unchanged live GPS/LVTO content.
- Strict backup shape, date, time, count and size checks before replacement; spreadsheet-formula protection for CSV; explicit scope for JSON backups.
- Separate saved-data status for Jumpseat and FDP/LTOT, on-demand offline readiness and a content-free diagnostic export.
- Storage, authentication-storage, network and focus helpers separated from app orchestration. Pinned test packages and lockfile; pinned Telegram Supabase import deployed as Edge Function version 13.
- Repeatable unit, fault-injection, responsive, accessibility and real service-worker tests. Publishing workflow depends on validation and packages only allow-listed public files. Updated rollback and private-content release checklist.
- Applied and verified least-privilege database hardening. An unrelated authenticated identity returns no private rows. Telegram still rejects unauthenticated requests.

## Administrative follow-through

The previously outstanding dashboard settings were completed and verified on 3 October 2026: public registration disabled, leaked-password protection enabled, and GitHub Pages switched to Actions. Existing users and recovery routes are retained.

Server-enforced framing protection is not available through this GitHub Pages configuration. On 3 October 2026 it was removed from the active work list as a disproportionate reason by itself to migrate this personal app. No hosting migration or weakening of existing controls has been made.

## Verification boundary

Browser simulation is not a physical iPad sign-off or validation of BA/Airbus procedures. Under test remains. Run the final release commands after any subsequent source edit; the exact-byte manifest intentionally rejects stale generated files.

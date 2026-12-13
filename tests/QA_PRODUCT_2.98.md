# OpsDeck 2.98 Product Improvements

13 December 2026. Implements the approved software proposals from the v2.97 review.

## Completed

1. Shared Jumpseat entry and backup constraints. The old 0-99 seat range is retained. New text entry has explicit limits; bounded longer legacy text and over-cap legacy calculator crews can still be backed up without truncation. Export validates its own restore contract and actual UTF-8 download size. Invalid or oversized data fails explicitly, without changing saved records.
2. The reference-PDF controller retries a replacement same-owner loader after an old failed operation, retaining owner/generation guards, pinned digest and filename checks.
3. Availability badges use the existing darker amber ink, and version labels no longer lose contrast through opacity. Populated Jumpseat home/entry layouts are included in browser accessibility checks.
4. Calculator conflicts show separate timestamps, report times, maximum FDP, discretion and final-sector inputs. Keep this device and Use cloud are deliberate calculator-only choices. Cloud adoption checks the revision again; a further change requires another review. Both calculator copies can be downloaded separately from the whole-app backup. Decide later leaves local data intact and a Settings review control. Concurrent Jumpseat conflicts are resolved first. Successful Refresh invalidates the old comparison. Offline/account changes close it safely.
5. Settings has Prepare for offline use. It prepares sources and matching PDFs, retries failed source persistence without replacing active wording/progress, and checks all saved resources. Tools show prepared/not-prepared status. The complete result includes the verification time in Zulu. Partial failures never produce an all-prepared result.
6. Backup controls use Download data backup and Restore data backup, with a separate spreadsheet download. Their scope remains Jumpseat and FDP/LTOT, not checklist progress or private PDF copies.
7. Settings has a Saved reference versions disclosure. It reports the verified saved source revisions separately from progress Updated timestamps. It does not claim that retained manuals are current or imply BA/Airbus approval.

No operational checklist wording, calculation logic, existing expiry periods, authentication permissions or approved PDF content was changed. Checklists retain Under test. The approved go-around version 8 binary is unchanged.

## Verification

- 332 unit/regression tests, including source-storage recovery, legacy backup round-trips, refreshed conflicts, owner/session changes, delayed Refresh after a deliberate choice and PDF loader replacement.
- 99 general browser checks per engine, Chromium and WebKit, covering iPad landscape/portrait/split and iPhone, screenshots, overflow, accessibility, conflict recovery, offline resources and deliberate updates.
- Six real bundled-SDK auth checks per engine, including 95 real seconds of expired-session callbacks. Confirm completion in the release evidence before publishing.
- Read-only private release gate verifies all four PDF byte digests and their live source/content matches. No PDF rebuild was required.
- Public allow-list build excludes private procedure text, PDFs, database scripts and tests.

## Deferred Content And Device Acceptance

The planned low-visibility approach/landing and RNP guides remain source/content work, not published placeholders. A private source inventory and locator plan was prepared. Current controlled revisions, aircraft scope/effectivity, RNP APCH versus AR scope and Ben's content approval are required before publication.

Physical iPad acceptance remains necessary: update through Settings, prepare on unrestricted internet, check required rows are Prepared, reopen tools/PDFs with Wi-Fi off, and check background/return and longer reopening. Test restricted BA Wi-Fi using the accepted disconnect/reopen/reconnect workaround. Do not clear website data or sign out during the offline test. Browser simulation does not establish indefinite iPadOS storage retention.

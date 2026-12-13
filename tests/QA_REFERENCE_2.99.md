# Go-around Brief UI, v2.99

13 December 2026.

- The whole Go-around brief tile is one link, matching the other Tools tiles.
- The aircraft/version/date subtitle, separate Open PDF link and download icon are removed from the tile. The saved version remains discoverable in Settings.
- A deliberate tap opens the verified private PDF in a separate screen using the browser's PDF handling. No forced download attribute or custom viewer was added.
- The approved version 8 PDF, its pinned digest/filename, owner-only source, offline cache and sign-out removal are unchanged.
- The tile has no nested interactive controls. Its title, focus treatment and layouts are tested across iPad landscape/portrait/split and iPhone, with day/night accessibility checks.
- Browser checks compare the cached Blob bytes with the approved local file and exercise the separate-screen handoff offline. Unit tests verify the single-link controller and removal of the download control.
- Native PDF rendering and return-to-app behaviour remain a physical iPad acceptance check. Headless-browser handoff is not a claim that the native viewer was visually verified. Playwright documents the headless PDF-navigation limitation: https://playwright.dev/docs/api/class-page#page-goto.

No checklist wording, calculator behaviour, authentication rules or PDF content changed. Settings updates remain deliberate; do not clear website storage or remove the Home Screen app to update.

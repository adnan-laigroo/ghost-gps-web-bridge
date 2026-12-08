# Implementation roadmap

## Current deployment status — December 9, 2026

- The public GitHub Pages dashboard is deployed with Firebase web configuration.
- The Firebase Spark project has Email/Password authentication, a Singapore Realtime Database, and published owner-scoped rules.
- GitHub Actions packages the Windows x64 bridge as a downloadable pilot artifact.
- The repository includes the authenticated dashboard relay and Windows bridge path, but a physical Windows/iPhone command round trip has not been verified in this environment.
- Live ads are not enabled. Ad provider approval and policy-compliant placements remain separate launch work.

The next milestone is a tester-run end-to-end validation using a test account and one authorized, paired iPhone. Keep the bridge local to the PC that can see the device.

## Phase 0 — cloud project and rules — complete

- Create Firebase project on Spark; deploy the prototype to GitHub Pages or Cloudflare Pages.
- Configure email/password Auth and the `users/{uid}` Realtime Database rules.
- Deploy a static hello/dashboard shell.
- Add emulator-based checks for authenticated read/write isolation and expired command rejection.

## Phase 1 — bridge presence — implemented; verify on tester hardware

- Extract the existing `PhysicalDeviceManager` device adapter into a bridge package.
- Add Windows tray/start/exit and sign-in UI.
- Sign in, register a bridge ID, publish online/offline heartbeat, and list connected phones.
- Package `GhostGPSBridge.exe` with PyInstaller. Store refresh token using Windows Credential Manager.

## Phase 2 — one safe command round trip — implemented; verify on tester hardware

- Add only `discover`, `set_target`, `start`, and `stop_restore` command types.
- Browser writes one command; bridge validates, executes locally, acknowledges; dashboard displays result.
- Test duplicate commands, stale commands, cloud loss, device unplug, and stop/restore recovery before multi-phone route work.
- Preserve per-device session isolation when adding multiple phones.

## Phase 3 — hosted dashboard features — pilot UI implemented; verify commands against phones

- Add map, coordinate search, favorites, route builder, joystick, and multi-device selection.
- Send a route payload once and let the bridge simulate route points locally rather than round-tripping every point through the cloud.
- Add bridge/device status, version display, diagnostics export without coordinates by default.

## Phase 4 — ads and public pilot

- Publish original setup and troubleshooting pages on an owned domain.
- Apply for an ad provider and get approval before enabling live inventory.
- Keep Start/Stop/map actions ad-free. If approved, test a same-page interstitial only on eligible navigation with the provider's cap and visible close control.
- Do not show an interstitial after every click.
- Pilot with a small tester group and monitor hosting quotas, command delivery, and invalid ad traffic.

## Phase 5 — scale and reliability

- Upgrade/migrate before Firebase free quotas interrupt regular use.
- Add crash reporting without precise coordinates, signed bridge updates, rollback, database backups, and incident/support process.
- Revisit auth/session revocation and command relay if accounts need team sharing or larger concurrent fleets.

## Acceptance criteria for the first end-to-end pilot

- A signed-in browser sees only its own bridge and devices.
- One command from browser reaches the correct bridge over an outbound connection and controls the selected iPhone.
- Another account cannot read or write that bridge's inbox/status.
- Expired and duplicate commands do not execute.
- If browser/cloud disconnects, local Stop & restore remains available.
- Dashboard never claims RUNNING before the bridge confirms that the local worker is running.

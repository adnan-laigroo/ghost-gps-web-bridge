# Ghost GPS Web Bridge

A browser dashboard and local Windows bridge for authorized iPhone location-simulation testing. The dashboard is hosted on GitHub Pages; the bridge runs on the Windows PC paired with the iPhone and relays commands through Firebase.

> **Release status: public pilot.** The hosted dashboard and Windows artifact build are deployed. A physical Windows/iPhone end-to-end validation is still required before this can be called production-ready. This project uses Apple's developer location simulation. It does not provide a permanent system-wide GPS override, and third-party apps may detect or ignore simulated locations.

## Use the hosted pilot

1. Open the [Ghost GPS dashboard](https://adnan-laigroo.github.io/ghost-gps-web-bridge/).
2. Create an account or sign in. Complete [Firebase setup](cloud/README.md) only if the dashboard reports that the service is not configured.
3. On the Windows PC paired with your authorized iPhone, [download the latest Windows bridge ZIP](https://github.com/adnan-laigroo/ghost-gps-web-bridge/releases/latest/download/GhostGPSBridge-Windows-x64.zip). This public release link does not require a GitHub sign-in. Browse [release notes and older versions](https://github.com/adnan-laigroo/ghost-gps-web-bridge/releases) or [build history](https://github.com/adnan-laigroo/ghost-gps-web-bridge/actions/workflows/build-windows-bridge.yml) as needed.
4. Run `GhostGPSBridge.exe` from the extracted folder and sign in with the same account used on the dashboard. Keep the bridge open.
5. Trust and pair the iPhone with Windows, then choose **Discover iPhones** in the dashboard. Set coordinates, apply the target, and choose **Start**. Use **Stop & restore** to end the developer simulation.

The bridge build is unsigned and Windows SmartScreen may display a warning. Do not run a build unless you trust this public repository and have reviewed its source.

## Before testing

- Use only devices you own or are authorized to test. Enable iOS Developer Mode and trust/pair each phone with the bridge PC.
- Keep the iPhone visible to the PC and keep the bridge app running during the test. Paired Wi-Fi discovery depends on Apple's Windows device services and the local network; use USB for initial setup and troubleshooting.
- If a phone disconnects, cloud commands cannot reach it. Reconnect it and use **Stop & restore**. The bridge also attempts local cleanup when it exits normally; a crash or power loss cannot guarantee cleanup.
- Stop & restore controls Apple's developer simulation session. It cannot undo locations cached by other apps or override independent location sources.

## Project layout

- `web/` — React and TypeScript dashboard.
- `bridge/` — Windows bridge and iPhone device adapter.
- `cloud/` — Firebase setup and Realtime Database rules.
- `docs/` — architecture, security, hosting, and release roadmap.

## Development

Requirements: Node.js 24 and Python 3.11 for the corresponding parts.

```sh
npm ci
npm run build
```

For a local web build, copy `cloud/.env.example` to `.env.local` and use the Firebase web app's public client values. Never add Firebase service-account keys or bridge credentials to the repository. See [bridge setup](bridge/README.md) and [Firebase setup](cloud/README.md).

## Current release checklist

- [x] Public GitHub Pages deployment
- [x] Firebase Authentication and owner-scoped Realtime Database rules
- [x] Windows x64 bridge artifact workflow with frozen-runtime smoke check
- [x] Browser dashboard connected to live bridge/device state
- [ ] Physical Windows and iPhone round trip: discover, apply target, start, change target, stop and restore
- [ ] Validate paired Wi-Fi discovery on supported Windows/iOS combinations
- [ ] Add a privacy notice, account deletion flow, signed Windows releases, and support process before broad public launch

Until the hardware checks above pass on supported configurations, treat this as a pilot, not a production service.

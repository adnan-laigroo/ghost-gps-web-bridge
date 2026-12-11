# Ghost GPS Web Bridge

A hosted dashboard that controls the Windows bridge running beside each user's own iPhone. The dashboard connects directly to `127.0.0.1` on that PC. It does not use Firebase, cloud command relays, or user accounts: three testers can use the same website, and each browser session controls only the bridge on its own computer.

> **Release status: pilot.** This tool uses Apple's developer location simulation for authorized testing. It is not a permanent, system-wide GPS override; third-party apps may detect or ignore simulated locations. Validate with a physical Windows PC and iPhone before relying on it.

## Use the hosted dashboard

1. On the Windows PC paired with your authorized iPhone, [download the latest bridge ZIP](https://github.com/adnan-laigroo/ghost-gps-web-bridge/releases/latest/download/GhostGPSBridge-Windows-x64.zip). The public release download does not require a GitHub account.
2. Extract the full ZIP and run `GhostGPSBridge.exe`. Keep its console window open. It discovers connected iPhones and prints a random pairing code.
3. On that same PC, open the [Ghost GPS dashboard](https://adnan-laigroo.github.io/ghost-gps-web-bridge/) in a current Chrome or Edge browser. Paste the pairing code and click **Connect this PC**. Approve the browser's local or loopback network permission when prompted.
4. Choose **Discover**, select a target on the map, then choose **Apply & start** beside the iPhone. Use **Stop & restore** when finished.

Each tester repeats these steps on their own computer. The bridge listens only on `127.0.0.1`, so another computer on the Wi-Fi cannot connect to it. The pairing code is generated each time the bridge starts; close the browser session or use **Disconnect** before sharing that PC.

## Browser permission and limits

The dashboard is HTTPS-hosted and asks the browser to connect to the loopback bridge only after the user clicks **Connect this PC**. Current Chrome requires permission for a public website to contact local software. [Chrome's Local Network Access permission](https://developer.chrome.com/docs/modern-web-guidance/guides/security/local-network-access/) covers loopback requests and requires a secure page. Safari may block HTTPS pages from calling a plain HTTP localhost endpoint; use current Chrome or Edge for this pilot.

This design requires the dashboard and bridge to run in the same browser/PC. It intentionally does not support controlling a bridge remotely from another computer. A fresh pairing code is required after restarting the bridge.

## Windows bridge notes

- Trust/pair each test iPhone with Windows, enable iOS Developer Mode, and keep it visible to the PC. USB is recommended for initial setup; paired Wi-Fi support depends on Apple's Windows device services and local network configuration.
- The bridge's random code is a local pairing secret. Treat it like a password and do not send it to other people.
- If a phone disconnects, reconnect it and use **Stop & restore**. The bridge also attempts cleanup when it exits normally; a crash or power loss cannot guarantee cleanup.
- This is an unsigned pilot executable; Windows SmartScreen may show a publisher warning. Review the public source before running it.

## Development

Requirements: Node.js 24 and Python 3.11.

```sh
npm ci
npm run build
```

The bridge API is implemented with Python's standard-library HTTP server and binds only to loopback. The HTTP API accepts requests only from the hosted dashboard or the local Vite development origin, and requires the current random pairing code in `X-Bridge-Token`.

## Project layout

- `web/` — React/TypeScript dashboard.
- `bridge/` — Windows local API and iPhone device adapter.
- `docs/` — architecture, security, hosting, and release notes.
- `.github/workflows/` — static GitHub Pages deployment and Windows bridge packaging.

## Release checklist

- [x] Public GitHub Pages dashboard and public Windows download.
- [x] Direct per-PC browser-to-bridge connection; no cloud relay or accounts.
- [x] Bridge binds to loopback and uses a one-run pairing code.
- [ ] Physical end-to-end validation: discover, apply, start, change target, stop and restore.
- [ ] Validate current Chrome/Edge local-network permission behavior on Windows.
- [ ] Validate paired Wi-Fi discovery on supported Windows/iOS combinations.
- [ ] Add a signed Windows release and support process before broad public launch.

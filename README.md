# Ghost GPS Web Bridge

Free, browser-hosted dashboard preview and design repository for a Windows bridge used in authorized iPhone location testing.

The web dashboard handles sign-in, device status, map controls, and ad placement. The bridge runs on the customer's Windows PC and communicates with connected iPhones over USB or the local Wi-Fi network. The cloud never connects directly to an iPhone.

> Status: the hosted dashboard includes Firebase sign-in and a live bridge-control panel. The sample map remains demo-only. A Firebase project is not configured yet, so live sign-in and browser-to-bridge commands remain disabled until its web settings and database rules are added.

## Architecture

```mermaid
flowchart LR
  B[Browser dashboard\nReact + TypeScript] -->|Firebase Auth + RTDB, after project setup| C[Firebase cloud\nAuth + Realtime Database]
  A[Windows bridge\nPython + pymobiledevice3] -->|outbound HTTPS/SSE| C
  A -->|USB or local Wi-Fi| I[iPhone fleet]
  B -->|static pilot dashboard| H[GitHub Pages]
  B -. ads on eligible web pages .-> AD[Ad Manager / approved ad provider]
```

The bridge stays on the user's PC. The browser sends a command to the cloud; the bridge receives the command and performs the iPhone operation locally. Both browser and bridge sign in as the same user. The bridge opens the cloud connection outbound, so no router port forwarding is needed.

Read [the architecture](docs/architecture.md), [security model](docs/security.md), and [free-tier hosting plan](docs/hosting.md).

## Proposed stack

| Part | Technology | Why |
| --- | --- | --- |
| Web dashboard | React, TypeScript, Vite | A clean hosted UI that can be updated without replacing the bridge. |
| Pilot hosting | GitHub Pages Free | Publishes this public repository's static Vite build at a free `github.io` URL. |
| Later production hosting | Cloudflare Pages Free | Optional if the project needs a separate deployment pipeline or `pages.dev` hostname. |
| Accounts and command relay | Firebase Authentication + Realtime Database (Spark) | Email/password accounts and a realtime channel shared by the browser and bridge. |
| Windows bridge | Python 3.11, existing `pymobiledevice3` integration, PyInstaller | A Windows x64 pilot artifact is built by GitHub Actions on each main-branch update. |
| Ads | Approved web ad provider; evaluate Google Ad Manager web interstitials | Same-page, frequency-capped interstitials on eligible web navigation. Never an ad for every control click. |

See [Firebase setup](cloud/README.md) and the [Windows bridge guide](bridge/README.md). GitHub Pages hosts the static dashboard; Firebase must be configured separately before live controls can connect.

## Current release steps

1. Create a Firebase Spark project and follow [the Firebase setup](cloud/README.md), including setting the five `VITE_FIREBASE_*` GitHub repository variables. The Pages workflow reads these values during its build.
2. Deploy the database rules using the Firebase CLI as described in that setup guide.
3. Download the `GhostGPSBridge-Windows-x64` artifact from the latest successful [Build Windows bridge](https://github.com/adnan-laigroo/ghost-gps-web-bridge/actions/workflows/build-windows-bridge.yml) run. Expand the ZIP and run `GhostGPSBridge.exe` from the extracted folder.
4. Follow [the Windows bridge guide](bridge/README.md) to set the Firebase web API key and Realtime Database URL in the Windows process environment, then sign in using the same account created on the hosted site.
5. Pair one authorized iPhone to that Windows PC and test Discover → Apply → Start → Stop & restore before adding other devices.

## Intended use flow

1. User opens the website and signs in.
2. User installs and starts the Windows bridge once on the PC that can see their iPhones.
3. The bridge signs in to the same account and connects outbound to Firebase.
4. The user selects an iPhone and sends a location or start/stop command from the browser.
5. Firebase delivers the short-lived command to that user's bridge. The bridge validates it and runs the local device operation.
6. The bridge streams device and session status back to the dashboard.

The iPhone must remain connected to the bridge PC by USB or same-LAN Wi-Fi. The PC, bridge, and internet connection must be running while the user controls it. A disconnected web session should not strand the phone: the bridge keeps a local **Stop & restore** action available.

## Ads model

This product has no subscription in this design. Revenue is intended to come from ads. Ad placement depends on publisher approval and the provider's policies. The dashboard must not interrupt Start, Stop & restore, map selection, or joystick controls. A popup-style interstitial can only be considered on eligible navigation, with a clear close option and a frequency cap. The Google Ad Manager web-interstitial default is one impression per ten minutes; ad delivery is not guaranteed on each action.

For launch, publish useful setup and troubleshooting pages and seek ad approval before enabling live ads. Ads on the interactive dashboard may not be accepted as content inventory. See [hosting and ad caveats](docs/hosting.md).

## Implementation roadmap

See [the phased roadmap](docs/roadmap.md). The first release should prove one browser-to-bridge command round trip before adding multi-phone polish or live ads.

## Privacy goals

- Location simulation stays on the user's computer and connected device.
- Do not send location history or exact coordinates to ad analytics.
- Keep command messages short-lived and delete them after acknowledgement/expiry.
- Do not include arbitrary shell or Python execution in cloud commands.
- Clearly explain what account and device metadata the cloud stores.

## Existing project

This design evolves the current Windows app in [ghost-gps-multi](https://github.com/adnan-laigroo/ghost-gps-multi). The bridge should reuse its tested `pymobiledevice3` device/session layer while removing the local Flask dashboard from the production bridge.

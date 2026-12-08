# Architecture

## Goal

Make the dashboard accessible from a browser while keeping all iPhone pairing, USB access, Bonjour discovery, and developer-location sessions on the user's own Windows PC.

## Components

### Web client

- React + TypeScript + Vite single-page app.
- The browser dashboard is hosted as static assets on GitHub Pages. Firebase provides account and command relay services; the local Windows bridge talks to paired iPhones.
- Uses Firebase Authentication for sign-in and Firebase Realtime Database for scoped device/bridge state and commands.
- Holds no Firebase Admin credential or other cloud secret.

### Windows bridge

- Python 3.11 console app packaged as `GhostGPSBridge.exe` with PyInstaller.
- Reuses the `pymobiledevice3` physical device adapter from the existing desktop app.
- Discovers only devices visible to this PC over USB or paired local Wi-Fi.
- Signs in to Firebase as the same user and streams only that user's bridge command path using the Realtime Database REST Server-Sent Events endpoint.
- Uses a Windows Credential Manager-backed refresh token store; never stores the password in a config file.
- Runs a local cleanup routine on normal Ctrl+C shutdown. The current console build does not have a tray UI or a separate on-screen local Stop button.

### Firebase

- Firebase Authentication owns user identities.
- Realtime Database stores bridge presence, a short-lived command inbox, command acknowledgements, and current device/session status.
- Security Rules enforce ownership by Firebase `auth.uid` at every path.
- No Firebase Admin SDK or service-account private key is shipped in the browser or bridge.

### Ads

- Ad code runs only in the hosted website, never in the Windows bridge.
- Start/stop/map interactions stay ad-free.
- Ads are not currently integrated. If added later, any web interstitial must be same-page, closable, and obey provider frequency caps and consent rules.
- Do not show an ad after every button click.

## Command flow

```mermaid
sequenceDiagram
  participant U as User browser
  participant F as Firebase Auth + RTDB
  participant W as Windows bridge
  participant P as iPhone
  U->>F: Sign in; write allowed command to own bridge inbox
  W->>F: Sign in; open authenticated stream for own inbox
  F-->>W: Deliver command event
  W->>W: Validate the authenticated account path, command type, expiry, and payload
  W->>P: Apply command through local USB/Wi-Fi developer session
  W->>F: Write acknowledgement and status
  F-->>U: Update device card/status
```

The cloud acts as an authenticated mailbox, not as the device controller. Use an idempotent command ID, short expiry, and one-time acknowledgement so a reconnect cannot replay an old start or location change.

## Realtime Database layout (draft)

```text
users/{uid}/bridges/{bridgeId}/
  presence: { online, appVersion, lastSeen }
  devices/{deviceId}: { displayName, model, iosVersion, transport, sessionStatus }
  inbox/{commandId}: { type, deviceId, createdAt, expiresAt, nonce, payload }
  results/{commandId}: { state, message, completedAt }
```

Rules must make each `users/{uid}` subtree readable/writable only by the authenticated owner. Validate command types and schema as tightly as RTDB Rules allow, then repeat full validation in the bridge. Do not put credentials, raw UDIDs, or location history in ad-facing analytics. Prefer a locally generated bridge/device alias; hash identifiers only if a stable cloud ID is needed and disclose it.

Commands should be allowlisted: `discover`, `set_target`, `start`, `stop_restore`, and later `play_route`. The bridge must never accept a shell command, executable path, Python code, or arbitrary method name from the cloud.

## Device and bridge lifecycle

- One bridge can control multiple iPhones visible to the same Windows PC.
- Multiple browser sessions can view/control the same bridge under the same account.
- Bridge heartbeat marks it online/offline. If the bridge disappears, the dashboard shows **Bridge offline** and disables start/location actions.
- Session expiry or billing is out of scope; the planned model is ad-supported and free.
- A cloud outage must not prevent the local Stop & restore action.
- A device disconnect or PC shutdown can interrupt a developer session; normal bridge exit requests local cleanup. Recovery behavior must be validated on each supported iOS/Windows combination. This is not a permanent GPS override.

## Network path

Use outbound TLS from bridge to Firebase only. Do not expose a Flask server or arbitrary command port on the user's LAN or public internet. The website talks to Firebase with the user's Firebase ID token; the bridge independently authenticates and receives only commands for that account.

## Future backend seam

Wrap Firebase behind small `AuthGateway` and `CommandTransport` interfaces. If free-tier limits become a problem, migrate the command transport to a Cloudflare Worker + Durable Object or a managed paid realtime service without rewriting the local iPhone adapter.

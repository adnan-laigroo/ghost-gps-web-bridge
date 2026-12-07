# Security and privacy requirements

The bridge can change a real device's simulated location, so command authentication and a reliable restore path are required before any public pilot.

## Identity and pairing

- The browser and bridge sign in to the same Firebase account.
- Use email/password or another non-SMS Firebase Auth provider for the first prototype.
- The bridge stores only a refresh token in Windows Credential Manager. Provide a sign-out/revoke action.
- RTDB rules scope every bridge, device, inbox, and result record to the authenticated `uid`.
- Never ship Firebase Admin credentials, private keys, payment secrets, or database service-account files.

## Command validation

- Allowlist the command type; never execute remote shell, Python, or arbitrary method calls.
- Verify owner/account, expected bridge ID, device ID, command ID, nonce, schema, and expiry in the bridge.
- Validate coordinates locally: latitude [-90, 90], longitude [-180, 180].
- Reject expired, duplicate, malformed, or unsupported commands and return a safe status message.
- Use short-lived inbox records and delete/acknowledge commands after processing. Do not replay queued commands after reconnect.
- Rate-limit repeated start/stop/target changes per account and bridge.

## Safe recovery

- Stop & restore stays available from the bridge tray/local UI, even if cloud auth expires or the browser closes.
- Cloud entitlement/ads outages must not block local cleanup.
- When a bridge loses cloud connectivity, finish the current locally held session according to the local session state; clearly mark cloud control offline. Do not leave a session stuck because a command cannot reach cloud.
- Device loss or PC shutdown ends the host session; the app must show this state honestly.

## Data minimization

- Do not send precise location coordinates to ad SDKs, analytics, or access logs.
- Store device names and versions only if needed for fleet display. Prefer account-scoped aliases over raw UDIDs.
- Commands may contain coordinates transiently; delete them on acknowledgement/expiry and do not keep a route history unless users explicitly save it.
- Document account data, bridge/device identifiers, ad cookies/consent, deletion, and support contact in a privacy notice.
- Never put ads beside Start/Stop/map buttons or style ad content to look like a control.

## Threats to test

- A user changes the `uid` or `bridgeId` in a browser request.
- A second user's token subscribes to another user's RTDB path.
- An old command is replayed when a bridge reconnects.
- A web ad or third-party script attempts to read command payloads or coordinates.
- A network interruption happens during Start or Stop & restore.
- The bridge process is killed while a DVT session is active.

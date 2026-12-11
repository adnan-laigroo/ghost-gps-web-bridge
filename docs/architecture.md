# Architecture

The dashboard is a static HTTPS site on GitHub Pages. Each tester runs a Windows bridge on the same PC as their iPhone. The browser connects to that PC's loopback interface; there is no central command service, Firebase project, or account system.

```mermaid
flowchart LR
  U[User browser on PC A] -->|HTTPS dashboard| P[GitHub Pages]
  U -->|HTTP loopback + one-run token| A[Bridge on PC A]
  A -->|Apple developer device services| IA[iPhone A]
  V[User browser on PC B] -->|HTTPS dashboard| P
  V -->|HTTP loopback + separate token| B[Bridge on PC B]
  B -->|Apple developer device services| IB[iPhone B]
```

## Browser to bridge

- The bridge binds only to `127.0.0.1:8765`. It is not reachable from the tester's Wi-Fi or the public internet.
- The bridge prints a fresh cryptographically random pairing token at startup. The user pastes it into the dashboard on that PC. The browser stores it in local storage until disconnect/reload; the bridge invalidates it when its process exits.
- CORS accepts only the production GitHub Pages origin and local Vite development origins. Each API request also needs the pairing token in `X-Bridge-Token`.
- The initial request is triggered by a user click so Chrome/Edge can show their local or loopback network permission. The dashboard then polls local state and issues commands directly.
- State responses expose a locally generated alias rather than the iPhone's raw UDID.

## Local API

- `GET /api/state` returns online state and currently discovered devices.
- `POST /api/command` accepts only `discover`, `set_target`, `apply_start`, `start`, `stop_restore`, `play_route`, `pause_route`, and `joystick`.
- The adapter validates coordinates, route lengths, durations, and joystick steps before using the existing Apple developer-simulation adapter.

## Boundaries

- The bridge and dashboard must run on the same computer and browser. Remote web control is intentionally unsupported by this local-only design.
- The user needs internet to open the hosted dashboard and retrieve map tiles/search results; bridge-to-phone control is local.
- The app is not a permanent, system-wide location override. Other apps may detect or ignore Apple's developer simulation.

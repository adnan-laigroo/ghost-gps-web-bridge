# Windows local bridge

The bridge runs on the Windows PC paired with the authorized iPhone. It starts a loopback-only HTTP API at `127.0.0.1:8765`, prints a fresh random pairing code, and accepts commands from the Ghost GPS dashboard running in a browser on the same PC. It does not require Firebase, email, password, or an internet connection for control after the dashboard has loaded.

## Downloaded Windows app

1. Download and extract the [latest Windows x64 bridge ZIP](https://github.com/adnan-laigroo/ghost-gps-web-bridge/releases/latest/download/GhostGPSBridge-Windows-x64.zip).
2. Run `GhostGPSBridge.exe` and keep the console window open.
3. Copy the pairing code from the console.
4. Open the hosted dashboard on that same PC in current Chrome or Edge, paste the code, and select **Connect this PC**. Approve local/loopback access if the browser asks.
5. Use **Discover iPhones** to list phones trusted and paired with this PC.

The code changes every time the bridge starts. Anyone with the code and access to the same PC's browser can control connected devices until the bridge exits. Do not share it.

## Run from source on Windows

1. Install Python 3.11 and trust/pair the iPhone over USB. Enable Developer Mode.
2. From this directory, create a virtual environment and install `requirements.txt`.
3. Run `python bridge.py`. The console displays the one-run pairing code.
4. Open the hosted dashboard in current Chrome or Edge on that computer, enter the code, and grant local access if requested.
5. Press Ctrl+C to stop; the bridge attempts to restore connected devices before exiting.

## Network and security

- The HTTP listener binds only to `127.0.0.1`; it is not exposed to the LAN or internet.
- CORS accepts only the hosted dashboard origin and local Vite development origins. Commands also require the random `X-Bridge-Token` header.
- Keep the bridge running during use. The local API is intentionally reachable only from a browser on that same PC.
- Chrome/Edge can require an explicit Local Network or Loopback Network permission for HTTPS sites that call local software. Safari may block HTTPS-to-HTTP localhost requests; Chrome or Edge is the supported pilot browser.
- The bridge does not provide permanent or system-wide GPS spoofing. It invokes Apple's developer location simulation for authorized testing, and some apps may ignore it.

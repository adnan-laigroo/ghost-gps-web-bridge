# Windows bridge

This source adapter receives short-lived commands from the Firebase Realtime Database and executes only `discover`, `set_target`, `start`, and `stop_restore` through the existing `pymobiledevice3` developer-location manager. It runs on the PC that is paired with the iPhones. The user must keep it running while controlling devices.

The bridge uses Firebase Email/Password Authentication. It stores the refresh token in the Windows credential vault through Python `keyring`; it does not write the password to a config file. Set `FIREBASE_API_KEY` and `FIREBASE_DATABASE_URL` from a Firebase Web App configuration, then start `bridge.py`. Do not pass a password through a shared `.env` file.

## Source run on Windows

1. Install Python 3.11 and Apple's device service. Pair and trust each iPhone over USB and enable Developer Mode.
2. From this folder, create a virtual environment and install `requirements.txt`.
3. Set `FIREBASE_API_KEY` and `FIREBASE_DATABASE_URL` in the process environment. Set `GHOSTGPS_EMAIL` or enter the email when prompted.
4. Run `python bridge.py`; enter the Firebase password at the secure prompt on first run.
5. Keep the bridge process open. On Ctrl+C it calls the existing manager's shutdown/restore for connected sessions.

## Important current limits

- [Download the latest Windows x64 bridge ZIP](https://github.com/adnan-laigroo/ghost-gps-web-bridge/releases/latest/download/GhostGPSBridge-Windows-x64.zip). This public release link does not require a GitHub sign-in. See [release notes and older versions](https://github.com/adnan-laigroo/ghost-gps-web-bridge/releases) or the [Build Windows bridge workflow](https://github.com/adnan-laigroo/ghost-gps-web-bridge/actions/workflows/build-windows-bridge.yml). Extract the ZIP and run `GhostGPSBridge.exe` from its folder. This is an unsigned pilot executable; Windows SmartScreen may show a publisher warning.
- A Firebase project, Email/Password Auth, Realtime Database, and deployed `cloud/database.rules.json` are prerequisites.
- The controller and bridge currently share one Firebase user identity. Give that account only to trusted testers; separate bridge claims/roles require a trusted token issuer before a wider release.
- Firebase identity and location simulation require internet; iPhone-to-PC control still uses USB or paired local Wi-Fi.
- Apple developer location simulation is for authorized testing. It does not permanently spoof physical GPS, and third-party apps can detect or ignore it.

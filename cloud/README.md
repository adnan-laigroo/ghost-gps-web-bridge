# Firebase setup for the live pilot

The web dashboard and Windows bridge use Firebase Authentication and Realtime Database. No Firebase project credentials are included in this repository.

## Project setup

1. Create a Firebase project on the no-cost Spark plan.
2. Add a Web App. Enable **Authentication → Email/Password** and create a **Realtime Database**.
3. In Authentication settings, add the hosted GitHub Pages origin to authorized domains.
4. In GitHub repository **Settings → Secrets and variables → Actions → Variables**, add all five values from the Firebase web app config using these exact names: `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_DATABASE_URL`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`. These values are public client config, not admin secrets. Rerun the **Deploy prototype to GitHub Pages** workflow after adding them.
5. For a local dashboard build, copy `cloud/.env.example` to the repository root as `.env.local` and enter the same values. Never put a service-account private key in the browser or bridge.
6. Install the Firebase CLI, run `firebase login`, then `firebase use --add` to select the project and `firebase deploy --only database` to publish the checked-in rules.
7. Create a test account on the site. Run the Windows bridge under that same trusted account.

The browser writes commands under `users/{uid}/bridges/{bridgeId}/commands/{commandId}`. Each message includes an allowlisted type, id, timestamp, 60-second expiry, optional opaque device alias, and payload. The bridge listens to only that account's inbox, runs the local device adapter, publishes device state and an acknowledgement, then deletes the command. Raw iPhone UDIDs stay in the bridge's local alias file.

## Current security boundary

The rules isolate one user's subtree from other Firebase users and validate command/result fields. The browser and bridge currently share the same user identity, so the account holder can write any data within that own subtree. This is acceptable only for a small trusted pilot. Before public testers, use separate bridge identities or a trusted token-issuing backend with role claims and more granular rules.

## Validation before a physical test

- Sign in to the hosted site and confirm the app can read the account's bridge path.
- Start the bridge and wait for `presence.online` and a device entry.
- Send `discover`, then `set_target`, then `start`; verify each result status before checking the test app.
- Send `stop_restore` and verify the acknowledgement reports completion.
- Test with one authorized, paired iPhone first. The iPhone must stay visible to the Windows PC; this uses Apple's developer simulation service and cannot promise every app will honor the simulated location.

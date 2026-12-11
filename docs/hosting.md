# Hosting

The dashboard is a static Vite build deployed to GitHub Pages. GitHub Pages serves the user interface only; it does not relay location commands or store accounts/device state. Commands stay in the user's browser and go directly to `127.0.0.1:8765` on that same PC.

## Deploy

The `Deploy dashboard to GitHub Pages` workflow builds the static frontend on pushes to `main` and publishes `dist/`. No Firebase variables, cloud secrets, or backend service are required. The Windows bridge is packaged separately by `Build Windows bridge` and published as a GitHub Release.

## Local control requirement

The hosted site must use HTTPS for browsers to allow local-network/loopback access. Chrome/Edge may show a permission prompt when the user clicks **Connect this PC**. The bridge must be running on the same PC as the browser and phone. A browser on another computer cannot reach that bridge with this design.

GitHub Pages and the bridge are free to host/run; internet access is still needed to load the hosted dashboard and external map/search services. The iPhone control requests themselves stay local to the PC.

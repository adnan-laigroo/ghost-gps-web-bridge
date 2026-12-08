# Free-tier hosting plan

Checked **8 December 2026**. Vendor quotas and terms can change; re-check linked pages before production deployment.

## Prototype hosting: GitHub Pages

This public repository deploys the React/Vite dashboard to GitHub Pages using a GitHub Actions workflow. GitHub Pages is available for public repositories on GitHub Free. Vite requires a build step and a repository-specific base path for a `username.github.io/repository/` URL; both are configured in this repository. [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Vite static deployment](https://vite.dev/guide/static-deploy).

GitHub Pages serves the frontend only. Firebase provides accounts and the realtime command channel; the Windows bridge runs locally on the PC. Actual device commands are available after the user signs in and starts a configured bridge.

## Later beta stack

### Cloudflare Pages Free — web files

If a separate product host is useful later, host the React/Vite static dashboard on Cloudflare Pages and initially use the free `*.pages.dev` hostname. Cloudflare currently lists 500 builds per month on the Free plan, unlimited static-asset requests, and a 25 MiB maximum per asset. Requests to server functions are subject to Workers quotas, so keep the first release static and send authenticated database traffic directly to Firebase. [Pages limits](https://developers.cloudflare.com/pages/platform/limits/) · [Pages pricing](https://developers.cloudflare.com/pages/functions/pricing/)

A custom domain is optional for the private beta but costs money to register. Ad-provider approval may require a proper owned domain and a public site with enough useful content; do not count on ads serving from a `pages.dev` preview.

### Firebase Spark — accounts and realtime commands

Use Firebase Authentication with email/password sign-in and Firebase Realtime Database for the authenticated command/status stream. Do not use phone/SMS authentication in the free prototype.

Current Spark allowances relevant to this design:

- Authentication: no-cost provider access; the Firebase Auth docs list 3,000 daily active users on Spark for most providers.
- Realtime Database: 100 simultaneous connections, 1 GB stored, and 10 GB/month downloads.
- External static hosting avoids spending Firebase Hosting's 360 MB/day Spark transfer quota on the dashboard assets.
- On Spark, hitting a Realtime Database quota can reject connections or turn off further usage until the quota resets. For two live connections per active user (browser and bridge), 100 connections is enough for a small pilot, not a large public launch.

Sources: [Firebase pricing](https://firebase.google.com/pricing/), [Authentication usage limits](https://firebase.google.com/docs/auth/limits), [Realtime Database limits](https://firebase.google.com/docs/database/usage/limits), [Spark quota behavior](https://firebase.google.com/docs/database/faq-and-troubleshooting).

## Why not Supabase Free for the first design?

Supabase is a reasonable alternative, but its current Free plan pauses projects that have too little activity over a seven-day window. That can make a small ad-funded utility unexpectedly unavailable. Firebase Spark's explicit realtime connection/download quotas are easier to estimate for this bridge prototype. If Supabase is preferred later, budget for a non-pausing plan when the product becomes a service people rely on. [Supabase free-project pausing](https://supabase.com/docs/guides/platform/free-project-pausing)

## Ads and hosting caveat

Hosting a page for free does not guarantee ad approval or revenue. Google Ad Manager web interstitials currently have a default cap of one impression per ten minutes, a clear exit option, and only fire on eligible events. Google AdSense policy also restricts ads in software applications and on non-content pages. Treat ads on the interactive control dashboard as **unapproved until the publisher explicitly accepts the site and inventory**. Start with original help/how-to pages for ad review; do not insert ads after every device-control click. [Ad Manager web interstitials](https://support.google.com/admanager/answer/9840201) · [AdSense placement policy](https://support.google.com/adsense/answer/1346295)

## When free tier stops being appropriate

Move to paid hosting once testers depend on the dashboard, quotas are regularly approached, or a free-plan cap interrupts sessions. At minimum, budget for a paid realtime database/service, owned domain, email delivery, backups/monitoring, and support. No-cost hosting is appropriate for development and a small pilot, not an uptime promise.

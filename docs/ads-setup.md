# Ghost GPS ad setup

## Current status

The hosted dashboard has no live advertising. The interactive location-control page is a software tool, so ad code is intentionally kept away from its buttons, map, downloads, and device controls. The separate `/guide/` page contains original setup and troubleshooting material and has three responsive ad positions prepared; they remain disabled until the publisher is approved and supplies valid account and ad-unit IDs.

Ads are not shown on every click. Do not add code that opens an ad popup when a visitor presses a device-control button. It can interrupt tests, create accidental ad interactions, and put the ad account at risk.

## What is needed to activate Google AdSense

1. Create or use the publisher's AdSense account and submit `https://adnan-laigroo.github.io/ghost-gps-web-bridge/` for review. Approval is controlled by Google; this code cannot guarantee it.
2. If the site serves ads to visitors in the EEA, UK, or Switzerland, configure a Google-certified consent management platform as required by Google before enabling ads.
3. After approval, create three responsive display ad units for the guide page and collect the publisher client ID (`ca-pub-…`) plus each numeric slot ID.
4. In `web/public/guide/index.html`, fill the `adConfig` values and set `approved` to `true` only after the account/site review and required consent setup are complete.
5. Add Google's exact `ads.txt` record at `web/public/ads.txt` using the publisher-specific value shown in the account, then deploy and verify the guide and AdSense diagnostics.
6. If you want a rewarded ad for access to a page, configure it through an eligible ad product's supported offerwall/rewarded flow. That needs separate account approval and should not be wired to ordinary map, start, stop, or download clicks. Ad availability is not guaranteed.

## Prepared placements

- `top`: after the guide introduction.
- `middle`: after troubleshooting.
- `bottom`: after the guide FAQ.

These positions are separate from functional controls and visibly labeled “Advertisement” when active. Auto ads, vignette frequency, consent prompts, and eligibility are managed in the publisher account; do not simulate them with homegrown popup code.

## Official policy references

- [AdSense placement policies](https://support.google.com/adsense/answer/1346295)
- [AdSense program policies](https://support.google.com/adsense/answer/48182)
- [Rewarded ad choice through Offerwall](https://support.google.com/adsense/answer/12726063)

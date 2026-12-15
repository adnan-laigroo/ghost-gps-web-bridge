# Ghost GPS advertising setup

## Current status

The site is verified in Monetag. Its MultiTag installation uses the supplied loader (`quge5.com`, tag ID `324329`) and the matching Monetag `sw.js` for Push Notifications zone `12496281`. The MultiTag provides OnClick, In-Page Push, Vignette, and Push Notifications under child zone IDs `12496278`–`12496281`. The older standalone scripts were removed to avoid duplicating these formats. Monetag's Installation Check should be run after the latest deployment; new zones can take time to begin serving ads.

The location dashboard is a functional testing tool. Ads are optional and never a condition of using device controls. In-Page Push and Vignette may display a banner or overlay, and OnClick may open a new tab after a click. Confirm that the formats do not block location controls or instructions on desktop or mobile.

## Publisher accounts

- [Adsterra publisher signup](https://beta.publishers.adsterra.com/signup/)
- [PropellerAds signup](https://propellerads.com/registration/)
- The PropellerAds signup page currently routes its **Publisher** option to [Monetag publisher signup](https://publishers.monetag.com/signUp). Use that official publisher route; do not create duplicate Monetag accounts.

The owner must enter account passwords, choose individual/company status, provide accurate contact and country details, accept the publisher agreement, verify the email, and complete any requested identity or payout checks. Do not commit payout details, identity documents, passwords, or ad account tokens to this repository.

Adsterra says it has no publisher minimum-traffic requirement. Its current published payout examples vary by method: $5 for Paxum, $25 for PayPal, $50 for local bank transfer, and $1,000 for standard wire transfer. Check the account dashboard for the methods currently available in the publisher's country. See [Adsterra's publisher requirements and payment guide](https://adsterra.com/blog/set-up-publishers-dashboard/).

## Activation after approval

1. The Monetag site is verified. The MultiTag loader and matching service worker are installed across the dashboard and public pages.
2. Do not install the old standalone tags alongside MultiTag or add duplicate copies of the MultiTag loader.
3. Run Monetag's optional Installation Check for the MultiTag after the latest deployment. A newly created zone can take up to an hour to start serving ads.
4. Add the exact publisher-specific `ads.txt` entries only if the network requests them. Never invent an `ads.txt` seller ID.
5. Review the network's privacy, consent, and disclosure requirements for the audience's countries.
6. Check the guide in desktop and mobile browsers with ad blockers disabled; ensure the ad can be dismissed and does not cover important setup steps.

## Installed tag

The supplied MultiTag loader appears once in each page's `<head>`. Monetag's four child zones are managed by the one loader; do not add their IDs as extra standalone scripts.

## References

- [Adsterra publisher signup](https://beta.publishers.adsterra.com/signup/)
- [Adsterra publisher requirements and payouts](https://adsterra.com/blog/set-up-publishers-dashboard/)
- [PropellerAds registration](https://propellerads.com/registration/)
- [Monetag publisher signup](https://publishers.monetag.com/signUp)
- [Monetag: install the ad tag](https://help.monetag.com/en/articles/6726318-how-do-i-get-started-as-a-publisher-paste-the-ad-tag-into-your-website)
- [Monetag: In-Page Push format](https://help.monetag.com/en/articles/6959534-in-page-push-ipp)

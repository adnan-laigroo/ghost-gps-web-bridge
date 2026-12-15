# Ghost GPS advertising setup

## Current status

The site is verified in Monetag and has one In-Page Push zone (zone `12496119`). Its tag is installed in the `<head>` of `/guide/` only. Monetag's installation check currently reports an error even though the live guide contains the tag; retry it from the zone page or contact Monetag support with the page URL if it continues to fail. Ads may take time to begin serving. The root dashboard intentionally does not load the ad tag.

The location dashboard is a functional testing tool. Keep ads away from the map, device list, and Start/Stop controls. Do not trigger ads on clicks, force popups, or make ads a condition of using device controls. The current Monetag In-Page Push format may display an ad banner over the guide page. Confirm that it remains dismissible and does not obscure instructions on desktop or mobile.

## Publisher accounts

- [Adsterra publisher signup](https://beta.publishers.adsterra.com/signup/)
- [PropellerAds signup](https://propellerads.com/registration/)
- The PropellerAds signup page currently routes its **Publisher** option to [Monetag publisher signup](https://publishers.monetag.com/signUp). Use that official publisher route; do not create duplicate Monetag accounts.

The owner must enter account passwords, choose individual/company status, provide accurate contact and country details, accept the publisher agreement, verify the email, and complete any requested identity or payout checks. Do not commit payout details, identity documents, passwords, or ad account tokens to this repository.

Adsterra says it has no publisher minimum-traffic requirement. Its current published payout examples vary by method: $5 for Paxum, $25 for PayPal, $50 for local bank transfer, and $1,000 for standard wire transfer. Check the account dashboard for the methods currently available in the publisher's country. See [Adsterra's publisher requirements and payment guide](https://adsterra.com/blog/set-up-publishers-dashboard/).

## Activation after approval

1. The Monetag site is already verified and zone `12496119` is created as In-Page Push.
2. The tag is in `web/public/guide/index.html`. Keep it there unless intentionally approving ads on additional pages.
3. Retry Monetag's Installation Check. If it still fails while `/guide/` visibly loads the tag, contact Monetag support with the zone ID and page URL.
4. Add the exact publisher-specific `ads.txt` entries only if the network requests them. Never invent an `ads.txt` seller ID.
5. Review the network's privacy, consent, and disclosure requirements for the audience's countries.
6. Check the guide in desktop and mobile browsers with ad blockers disabled; ensure the ad can be dismissed and does not cover important setup steps.

## Existing AdSense loader

`web/public/guide/index.html` contains the active Monetag In-Page Push loader for zone `12496119`. Do not add duplicate copies of the same tag: Monetag warns that each duplicate runs independently and does not add revenue. No AdSense ad units have been activated.

## References

- [Adsterra publisher signup](https://beta.publishers.adsterra.com/signup/)
- [Adsterra publisher requirements and payouts](https://adsterra.com/blog/set-up-publishers-dashboard/)
- [PropellerAds registration](https://propellerads.com/registration/)
- [Monetag publisher signup](https://publishers.monetag.com/signUp)
- [Monetag: install the ad tag](https://help.monetag.com/en/articles/6726318-how-do-i-get-started-as-a-publisher-paste-the-ad-tag-into-your-website)
- [Monetag: In-Page Push format](https://help.monetag.com/en/articles/6959534-in-page-push-ipp)

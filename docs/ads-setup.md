# Ghost GPS advertising setup

## Current status

The site is verified in Monetag and has three zones: In-Page Push (`12496119`), OnClick/Popunder (`12496162`), and Vignette Banner (`12496206`). The tags are installed in the `<head>` across the root dashboard and public pages. The OnClick format can open a new ad tab after a visitor clicks; Vignette may show an overlay banner. Ads may take time to begin serving.

The location dashboard is a functional testing tool. Ads are optional and never a condition of using device controls. In-Page Push and Vignette may display a banner or overlay, and OnClick may open a new tab after a click. Confirm that the formats do not block location controls or instructions on desktop or mobile.

## Publisher accounts

- [Adsterra publisher signup](https://beta.publishers.adsterra.com/signup/)
- [PropellerAds signup](https://propellerads.com/registration/)
- The PropellerAds signup page currently routes its **Publisher** option to [Monetag publisher signup](https://publishers.monetag.com/signUp). Use that official publisher route; do not create duplicate Monetag accounts.

The owner must enter account passwords, choose individual/company status, provide accurate contact and country details, accept the publisher agreement, verify the email, and complete any requested identity or payout checks. Do not commit payout details, identity documents, passwords, or ad account tokens to this repository.

Adsterra says it has no publisher minimum-traffic requirement. Its current published payout examples vary by method: $5 for Paxum, $25 for PayPal, $50 for local bank transfer, and $1,000 for standard wire transfer. Check the account dashboard for the methods currently available in the publisher's country. See [Adsterra's publisher requirements and payment guide](https://adsterra.com/blog/set-up-publishers-dashboard/).

## Activation after approval

1. The Monetag site is verified and three zones are active: In-Page Push `12496119`, OnClick `12496162`, and Vignette `12496206`.
2. All three tags are included in the page heads across the dashboard and public pages.
3. Run Monetag's optional Installation Check for the new zones. Contact Monetag support if a tag is present but not detected.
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

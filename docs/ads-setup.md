# Ghost GPS advertising setup

## Current status

There are no live ads yet. The `/guide/` page has three responsive ad positions, but its current loader is configured only for Google AdSense and remains disabled. Adsterra or Monetag/PropellerAds code cannot be activated until the publisher account and site are approved and the network provides the actual ad-unit code.

The location dashboard is a functional testing tool. Keep ads away from the map, device list, and Start/Stop controls. Do not trigger ads on clicks, force popups, or make ads a condition of using device controls. Use clearly labeled banner/native placements on help and guide pages instead.

## Publisher accounts

- [Adsterra publisher signup](https://beta.publishers.adsterra.com/signup/)
- [PropellerAds signup](https://propellerads.com/registration/)
- The PropellerAds signup page currently routes its **Publisher** option to [Monetag publisher signup](https://publishers.monetag.com/signUp). Use that official publisher route; do not create duplicate Monetag accounts.

The owner must enter account passwords, choose individual/company status, provide accurate contact and country details, accept the publisher agreement, verify the email, and complete any requested identity or payout checks. Do not commit payout details, identity documents, passwords, or ad account tokens to this repository.

Adsterra says it has no publisher minimum-traffic requirement. Its current published payout examples vary by method: $5 for Paxum, $25 for PayPal, $50 for local bank transfer, and $1,000 for standard wire transfer. Check the account dashboard for the methods currently available in the publisher's country. See [Adsterra's publisher requirements and payment guide](https://adsterra.com/blog/set-up-publishers-dashboard/).

## Activation after approval

1. Add `https://ghostgps.datavaleai.com` to each publisher account and complete its ownership or site review.
2. In each account, choose standard display or native banner units for the guide/help pages. Avoid popunder, full-screen, in-page push, or interstitial formats on this utility site.
3. Copy the exact ad code and unit IDs supplied by the approved publisher account. Do not guess or reuse another publisher's IDs.
4. Place the code only in the labeled content slots on `/guide/` (and add more content-page slots only if desired). Keep the ad controls separate from the live location dashboard.
5. Add the exact publisher-specific `ads.txt` entries if the network requests them. Never invent an `ads.txt` seller ID.
6. Review the network's privacy, consent, and disclosure requirements for the audience's countries before turning ads on.
7. Build and deploy, then verify that each unit loads, is labeled “Advertisement,” and does not block the guide or controls.

## Existing AdSense loader

`web/public/guide/index.html` currently contains a disabled AdSense-only loader. After selecting the network, replace or extend that loader with the exact approved code for the selected network. Keep `approved` false and the slots hidden until the account has approved the domain and real IDs have been entered.

## References

- [Adsterra publisher signup](https://beta.publishers.adsterra.com/signup/)
- [Adsterra publisher requirements and payouts](https://adsterra.com/blog/set-up-publishers-dashboard/)
- [PropellerAds registration](https://propellerads.com/registration/)
- [Monetag publisher signup](https://publishers.monetag.com/signUp)

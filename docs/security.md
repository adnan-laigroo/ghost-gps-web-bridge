# Security notes

- The local bridge binds exclusively to IPv4 loopback (`127.0.0.1`), not all interfaces. Firewall/network peers cannot reach its command API.
- The bridge generates a random per-process pairing token with Python `secrets`; only requests with that token and an allowlisted `Origin` are accepted. The token is invalid after the process exits.
- The browser sends the token in a request header, not in a URL. Local browser storage retains it until the user disconnects or clears site data.
- The token is a local authorization secret. Anyone who can use the same Windows account/browser profile while the bridge runs may be able to control the bridge. Do not share it or leave the bridge open on a shared PC.
- CORS is defense in depth and is not authentication by itself. The token is required on every API request.
- Device UDIDs remain in the Windows bridge process and local alias file; only opaque aliases are shown to the dashboard.
- The dashboard uses third-party map tiles and geocoding for map display/search. Avoid entering private addresses if that would disclose sensitive location data to those providers.
- Use only iPhones you own or are authorized to test. Apple's developer location simulation is detectable and may be ignored by other apps.

## Future changes

If remote control across PCs is added later, the loopback design must be replaced by a secure authenticated relay. Do not expose the current local HTTP API to the LAN or public internet, and do not add unauthenticated cloud command paths.

# Is It Orange-Clouded?

Browser extension (Chrome + Firefox) that checks if the current website is "orange-clouded". Done by checking if the A/AAAA (ipv4 vs ipv6) addresses that the current domain name resolves to are within the published Cloudflare IP ranges. Embeds the ranges in at build time.

This project has no affiliation with Cloudflare.



# agent slop below on how to build
## Building

Built with [WXT](https://wxt.dev); plain TypeScript, no runtime dependencies. Popup-only (no background script).

```sh
bun install
bun run build            # refresh IP ranges, then zip both browsers
bun run build:chrome     # unpacked → .output/chrome-mv3
bun run build:firefox    # unpacked → .output/firefox-mv3
bun run dev              # live-reload dev browser (dev:firefox for Firefox)
```

`bun run build` produces `.output/is-it-orange-clouded-{chrome,firefox}-v<version>.zip` plus `is-it-orange-clouded-<version>-sources.zip` for AMO review.

Refresh `data/cloudflare-ips.json` alone with `bun run refresh-ips`.

## Loading manually

- **Chrome:** `chrome://extensions` → Developer mode → Load unpacked → `.output/chrome-mv3`
- **Firefox:** `about:debugging#/runtime/this-firefox` → Load Temporary Add-on → `.output/firefox-mv3/manifest.json`
- **Firefox for Android (142+):** `bunx web-ext run -t firefox-android --source-dir .output/firefox-mv3 --android-device <id>` (USB debugging on), or install the AMO-signed build from the Add-ons menu

## Releases

`.github/workflows/release.yml`:

- push to `main`: type-checks, builds, lints the Firefox build, uploads artifacts
- tag `v*`: publishes both zips to a GitHub Release with auto-generated notes

> **Note:** the Firefox zip is unsigned. Unsigned add-ons install only in Firefox Developer Edition / Nightly (with `xpinstall.signatures.required=false`) or as temporary add-ons. For a permanently installable build, sign it on [addons.mozilla.org](https://addons.mozilla.org).

## Permissions

- `activeTab` — read the current tab's URL only while the popup is open. No browsing history, no background tab scanning.
- No host permissions: the DNS-over-HTTPS resolvers (`cloudflare-dns.com`, fallback `dns.google`) send `Access-Control-Allow-Origin: *`, so the popup can query them with plain CORS fetches.

## License

AGPL-3.0-or-later (see `LICENSE`).

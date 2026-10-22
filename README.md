# Is It Orange-Clouded?

Browser extension (Chrome + Firefox) that checks if the current website is "orange-clouded". Done by checking if the A/AAAA (ipv4 vs ipv6) addresses that the current domain name resolves to are within the published Cloudflare IP ranges. Embeds the ranges in at build time.

This project has no affiliation with Cloudflare.



# agent slop below on how to build
## Building

```sh
bun install
bun run build
```

Produces:

- `dist/is-it-orange-clouded-chrome-v<version>.zip`
- `dist/is-it-orange-clouded-firefox-v<version>.xpi`

plus unpacked directories under `build/chrome/` and `build/firefox/`.

Refresh the embedded ranges without a full build:

```sh
bun run refresh-ips
```

## Loading manually

- **Chrome:** `chrome://extensions` → Developer mode → Load unpacked → `build/chrome`
- **Firefox:** `about:debugging#/runtime/this-firefox` → Load Temporary Add-on → `build/firefox/manifest.json`

## Releases

`.github/workflows/release.yml`:

- push to `main`: builds, lints the Firefox build, uploads artifacts
- tag `v*`: builds and publishes the `.zip` and `.xpi` to a GitHub Release with auto-generated notes

> **Note:** the `.xpi` is unsigned. Unsigned add-ons install only in Firefox Developer Edition / Nightly (with `xpinstall.signatures.required=false`) or as temporary add-ons. For a permanently installable build, sign it on [addons.mozilla.org](https://addons.mozilla.org). The Chrome build is loaded unpacked or distributed via the Chrome Web Store.

## Permissions

- `activeTab` — read the current tab's URL only while the popup is open. No browsing history, no background tab scanning.
- Host permissions for `cloudflare-dns.com` and `dns.google` — DNS-over-HTTPS lookups only.

## License

AGPL-3.0-or-later (see `LICENSE`).

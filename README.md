# Is It Orange-Clouded?

Browser extension (Chrome + Firefox) that checks whether the current page is served through Cloudflare.

**Definition:** the current tab's hostname resolves to an IP address inside the Cloudflare IP ranges published at [`https://api.cloudflare.com/client/v4/ips`](https://api.cloudflare.com/client/v4/ips) — i.e. "orange-clouded" proxied DNS.

## How it works

1. The popup reads the active tab's URL (`activeTab` permission) and extracts the hostname.
2. The background script resolves the hostname to its A and AAAA records via DNS-over-HTTPS (Cloudflare resolver, Google fallback).
3. Every returned address is matched against Cloudflare's published IPv4/IPv6 CIDR ranges, which are **embedded into the extension at build time**.
4. The popup shows the verdict plus a per-address breakdown.

## Layout

| Path | Purpose |
| --- | --- |
| `shared/` | Browser-agnostic detection code: IP parsing + CIDR matching, DoH resolver, detector, minimal `chrome` API shim |
| `src/` | Extension entrypoints (background, popup) and popup UI |
| `scripts/` | Build pipeline, manifest builders, icon generator |
| `data/cloudflare-ips.json` | Committed snapshot of Cloudflare ranges; refreshed at build time |

Both browsers load the same bundled shared code; only the generated `manifest.json` differs (Chrome service worker vs Firefox event page).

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
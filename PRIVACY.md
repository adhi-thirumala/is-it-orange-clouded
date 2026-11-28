# Privacy Policy — Is It Orange-Clouded?

The extension does not collect, store, or transmit any data to the developer. It has no analytics, no tracking, and no servers of its own.

When you click the toolbar icon, the extension reads the hostname of the current tab and sends it as a DNS query over HTTPS to Cloudflare's public resolver (cloudflare-dns.com), or to Google Public DNS (dns.google) if Cloudflare's resolver fails. This is the same lookup your browser does when you visit the site. Those providers' policies apply to the query:

- Cloudflare: https://developers.cloudflare.com/1.1.1.1/privacy/public-dns-resolver/
- Google: https://developers.google.com/speed/public-dns/privacy

Nothing is sent unless you open the popup. The result is shown only in the popup and is not saved.

Contact: open an issue at https://github.com/adhi-thirumala/is-it-orange-clouded/issues

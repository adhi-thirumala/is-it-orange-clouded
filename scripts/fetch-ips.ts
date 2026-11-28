/// <reference types="bun" />
// Refreshes data/cloudflare-ips.json from Cloudflare's API. On failure the
// committed snapshot is kept, so offline builds still work.
const OUT = new URL("../data/cloudflare-ips.json", import.meta.url)

try {
  const res = await fetch("https://api.cloudflare.com/client/v4/ips")
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const { result } = await res.json()
  if (!Array.isArray(result?.ipv4_cidrs) || !Array.isArray(result?.ipv6_cidrs)) throw new Error("unexpected payload")
  const { etag, ipv4_cidrs, ipv6_cidrs } = result
  await Bun.write(OUT, JSON.stringify({ etag, ipv4_cidrs, ipv6_cidrs }, null, 2) + "\n")
  console.log(`Cloudflare ranges: ${ipv4_cidrs.length} IPv4, ${ipv6_cidrs.length} IPv6 (etag ${etag})`)
} catch (error) {
  if (!(await Bun.file(OUT).exists())) throw error
  console.warn(`Range refresh failed (${error}); using committed snapshot.`)
}

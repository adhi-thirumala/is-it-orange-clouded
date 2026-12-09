import { browser } from "wxt/browser"
import { isCloudflare } from "@/utils/cidr"

// Extensions cannot make raw DNS queries, so resolve A + AAAA via DNS-over-HTTPS.
const resolve = (resolver: string, name: string) =>
  Promise.all([1, 28].map(async (type) => {
    const res = await fetch(`${resolver}?name=${encodeURIComponent(name)}&type=${type}`, {
      headers: { accept: "application/dns-json" }
    })
    if (!res.ok) throw new Error(`DNS lookup failed (HTTP ${res.status})`)
    const { Answer = [] }: { Answer?: Array<{ type: number; data: string }> } = await res.json()
    return Answer.filter((a) => a.type === type).map((a) => a.data)
  }))

const $ = (id: string) => document.getElementById(id)!
const host = $("host"), status = $("status"), list = $("list"), detail = $("detail")

const run = async () => {
  status.className = list.textContent = detail.textContent = ""
  status.textContent = "Checking…"
  try {
    const [tab] = await browser.tabs.query({ active: true, currentWindow: true })
    const href = tab?.url ?? ""
    const url = URL.canParse(href) ? new URL(href) : undefined
    if (url?.protocol !== "http:" && url?.protocol !== "https:") throw new Error("This is not an HTTP(S) page.")
    host.textContent = url.hostname
    const addresses = (await resolve("https://cloudflare-dns.com/dns-query", url.hostname)
      .catch(() => resolve("https://dns.google/resolve", url.hostname))).flat()
    if (addresses.length === 0) throw new Error("Hostname did not resolve to an A or AAAA record.")
    const records = addresses.map((ip) => ({ ip, cf: isCloudflare(ip) }))
    const cf = records.some((r) => r.cf)
    status.className = cf ? "cloudflare" : "not-cloudflare"
    status.textContent = cf ? "Behind Cloudflare" : "Not behind Cloudflare"
    list.append(...records.map((r) => Object.assign(document.createElement("li"), { textContent: r.ip, className: r.cf ? "cf" : "" })))
  } catch (e) {
    status.textContent = "Could not determine"
    detail.textContent = e instanceof Error ? e.message : String(e)
  }
}

browser.runtime.getPlatformInfo().then(({ os }) => document.documentElement.classList.toggle("android", os === "android"))
$("version").textContent = `v${browser.runtime.getManifest().version}`
$("recheck").onclick = run
run()

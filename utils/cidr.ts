import { ipv4_cidrs, ipv6_cidrs } from "../data/cloudflare-ips.json"

const bin = (n: number, width: number) => n.toString(2).padStart(width, "0")

// Address as a family-tagged bit string ("4" + 32 bits, "6" + 128 bits), so a
// CIDR match is a prefix check and v4 ranges can never match v6 addresses.
const toBits = (ip: string): string | undefined => {
  if (!ip.includes(":")) {
    const octets = ip.split(".")
    if (octets.length !== 4 || !octets.every((o) => /^\d{1,3}$/.test(o) && +o < 256)) return
    return "4" + octets.map((o) => bin(+o, 8)).join("")
  }
  const halves = ip.replace(/%.*/, "").split("::")
  if (halves.length > 2) return
  const [head = [], tail] = halves.map((h) => (h ? h.split(":") : []))
  let groups = head
  if (tail) {
    const fill = 8 - head.length - tail.length
    if (fill < 1) return
    groups = [...head, ...Array<string>(fill).fill("0"), ...tail]
  }
  if (groups.length !== 8 || !groups.every((g) => /^[\da-f]{1,4}$/i.test(g))) return
  return "6" + groups.map((g) => bin(parseInt(g, 16), 16)).join("")
}

const PREFIXES = [...ipv4_cidrs, ...ipv6_cidrs].map((cidr) => {
  const [addr = "", len = ""] = cidr.split("/")
  return toBits(addr)!.slice(0, 1 + +len)
})

export const isCloudflare = (ip: string) => {
  const bits = toBits(ip)
  return bits !== undefined && PREFIXES.some((p) => bits.startsWith(p))
}

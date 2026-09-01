// Pure IPv4/IPv6 parsing and CIDR range matching.
// This module has no dependency on the embedded range data, so the build
// script can reuse the same parsers to precompute the ranges at build time.

const IPV4_MAX = 0xffffffff >>> 0;
const IPV6_MAX = (1n << 128n) - 1n;

export function parseIPv4(ip) {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(ip);
  if (!m) return null;
  const octets = [m[1], m[2], m[3], m[4]].map(Number);
  if (octets.some((o) => o > 255)) return null;
  return (((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0);
}

function expandIPv6Groups(ip) {
  const halves = ip.split('::');
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(':') : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  if (halves.length === 1) {
    if (head.length !== 8) return null;
    return head;
  }
  const missing = 8 - head.length - tail.length;
  if (missing < 1) return null;
  return [...head, ...new Array(missing).fill('0'), ...tail];
}

function groupsToBigInt(groups) {
  let value = 0n;
  for (const group of groups) {
    if (!/^[0-9a-fA-F]{1,4}$/.test(group)) return null;
    value = (value << 16n) | BigInt(parseInt(group, 16));
  }
  return value;
}

export function parseIPv6(ip) {
  const zone = ip.indexOf('%');
  if (zone !== -1) ip = ip.slice(0, zone);
  const groups = expandIPv6Groups(ip);
  if (!groups) return null;
  return groupsToBigInt(groups);
}

// ranges for IPv4 are [network uint32, prefixLength]; for IPv6 they are
// [network as 32-hex-char string, prefixLength].
export function matchIPv4(ipInt, ranges) {
  for (const [network, bits] of ranges) {
    const mask = bits === 0 ? 0 : (IPV4_MAX << (32 - bits)) >>> 0;
    if (((ipInt & mask) >>> 0) === ((network & mask) >>> 0)) return true;
  }
  return false;
}

export function matchIPv6(ipBig, ranges) {
  for (const [networkHex, bits] of ranges) {
    const network = BigInt('0x' + networkHex);
    const mask = bits === 0 ? 0n : IPV6_MAX << BigInt(128 - bits);
    if ((ipBig & mask) === (network & mask)) return true;
  }
  return false;
}

export function isInCloudflareRanges(ip, ipv4Ranges, ipv6Ranges) {
  if (ip.includes(':')) {
    const value = parseIPv6(ip);
    return value !== null && matchIPv6(value, ipv6Ranges);
  }
  const value = parseIPv4(ip);
  return value !== null && matchIPv4(value, ipv4Ranges);
}
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'data', 'cloudflare-ips.json');
const API = 'https://api.cloudflare.com/client/v4/ips';

const response = await fetch(API, { headers: { accept: 'application/json' } });
if (!response.ok) {
  console.error(`Failed to fetch ${API}: HTTP ${response.status}`);
  process.exit(1);
}
const body = await response.json();
if (
  !body.success ||
  !body.result ||
  !Array.isArray(body.result.ipv4_cidrs) ||
  !Array.isArray(body.result.ipv6_cidrs)
) {
  console.error('Unexpected payload from Cloudflare IPs API.');
  process.exit(1);
}

const snapshot = {
  etag: body.result.etag,
  fetchedAt: new Date().toISOString(),
  ipv4_cidrs: body.result.ipv4_cidrs,
  ipv6_cidrs: body.result.ipv6_cidrs,
};

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(snapshot, null, 2) + '\n');
console.log(
  `Wrote ${snapshot.ipv4_cidrs.length} IPv4 + ${snapshot.ipv6_cidrs.length} IPv6 ranges (etag ${snapshot.etag}) to data/cloudflare-ips.json`,
);
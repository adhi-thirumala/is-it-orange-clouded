import { resolveAddresses } from './resolver.js';
import { isCloudflareIP } from './ranges.js';

// Resolves a hostname and checks every returned A/AAAA address against
// Cloudflare's published ranges. Returns:
//   { hostname, status: 'cloudflare' | 'not-cloudflare' | 'unknown',
//     addresses: [{ ip, cloudflare }], resolver, error? }
export async function checkHost(hostname) {
  try {
    const { addresses, resolver } = await resolveAddresses(hostname);
    const resolved = addresses.map((ip) => ({ ip, cloudflare: isCloudflareIP(ip) }));
    if (resolved.length === 0) {
      return {
        hostname,
        status: 'unknown',
        addresses: [],
        resolver,
        error: 'Hostname did not resolve to an A or AAAA record.',
      };
    }
    const cloudflare = resolved.some((record) => record.cloudflare);
    return {
      hostname,
      status: cloudflare ? 'cloudflare' : 'not-cloudflare',
      addresses: resolved,
      resolver,
    };
  } catch (error) {
    return {
      hostname,
      status: 'unknown',
      addresses: [],
      resolver: null,
      error: error && error.message ? error.message : String(error),
    };
  }
}
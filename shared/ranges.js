import { IPV4_RANGES, IPV6_RANGES } from './generated/ips.js';
import { isInCloudflareRanges } from './ip.js';

export function isCloudflareIP(ip) {
  return isInCloudflareRanges(ip, IPV4_RANGES, IPV6_RANGES);
}
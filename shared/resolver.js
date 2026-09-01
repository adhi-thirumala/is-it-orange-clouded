// Resolves a hostname to A/AAAA addresses via DNS-over-HTTPS, trying
// Cloudflare's resolver first and falling back to Google's.
//
// Extensions cannot make raw DNS queries, so DoH is the portable way to map
// a hostname to the IP addresses the client would actually reach.

const ENDPOINTS = [
  {
    name: 'Cloudflare',
    build(name, type) {
      return {
        url: `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`,
        headers: { accept: 'application/dns-json' },
      };
    },
  },
  {
    name: 'Google',
    build(name, type) {
      return {
        url: `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`,
        headers: {},
      };
    },
  },
];

async function query(endpoint, name, type) {
  const { url, headers } = endpoint.build(name, type);
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`DNS lookup failed (HTTP ${response.status})`);
  const json = await response.json();
  const wantedType = type === 'A' ? 1 : 28;
  return (json.Answer || [])
    .filter((record) => record.type === wantedType)
    .map((record) => record.data);
}

export async function resolveAddresses(hostname) {
  let lastError;
  for (const endpoint of ENDPOINTS) {
    try {
      const [ipv4, ipv6] = await Promise.all([
        query(endpoint, hostname, 'A'),
        query(endpoint, hostname, 'AAAA'),
      ]);
      const addresses = [...ipv4, ...ipv6];
      return { addresses, resolver: endpoint.name };
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error('No DNS resolver available');
}
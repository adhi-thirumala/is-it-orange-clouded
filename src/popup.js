import { getActiveTab, sendMessage, getManifest } from '../shared/api.js';

const STATUS_TEXT = {
  cloudflare: 'Behind Cloudflare',
  'not-cloudflare': 'Not behind Cloudflare',
  unknown: 'Could not determine',
};

function el(id) {
  return document.getElementById(id);
}

function setStatus(statusEl, status, text) {
  statusEl.textContent = text;
  statusEl.className = `status status-${status}`;
}

function render(result) {
  const statusEl = el('status');
  const listEl = el('addresses');
  const detailEl = el('detail');

  const ok = result && (result.status === 'cloudflare' || result.status === 'not-cloudflare');
  setStatus(statusEl, ok ? result.status : 'unknown', ok ? STATUS_TEXT[result.status] : STATUS_TEXT.unknown);

  listEl.textContent = '';
  for (const record of (result && result.addresses) || []) {
    const li = document.createElement('li');
    li.className = 'address';

    const ip = document.createElement('span');
    ip.className = 'ip';
    ip.textContent = record.ip;

    const badge = document.createElement('span');
    badge.className = record.cloudflare ? 'badge badge-cloudflare' : 'badge badge-not';
    badge.textContent = record.cloudflare ? 'Cloudflare' : 'Not Cloudflare';

    li.append(ip, badge);
    listEl.append(li);
  }

  if (result && result.error) {
    detailEl.textContent = result.error;
  } else if (result && result.addresses && result.addresses.length > 0) {
    const matched = result.addresses.filter((record) => record.cloudflare).length;
    detailEl.textContent =
      `Resolved via ${result.resolver} DNS. ${matched} of ${result.addresses.length} ` +
      "address(es) match Cloudflare's published ranges.";
  } else {
    detailEl.textContent = '';
  }
}

async function run() {
  const statusEl = el('status');
  const detailEl = el('detail');
  const hostnameEl = el('hostname');

  setStatus(statusEl, 'unknown', 'Checking…');

  let tab;
  try {
    tab = await getActiveTab();
  } catch (error) {
    setStatus(statusEl, 'unknown', STATUS_TEXT.unknown);
    detailEl.textContent = error.message;
    return;
  }

  const url = tab && tab.url;
  if (!url) {
    setStatus(statusEl, 'unknown', STATUS_TEXT.unknown);
    detailEl.textContent = 'Could not read the active tab URL.';
    return;
  }

  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    setStatus(statusEl, 'unknown', STATUS_TEXT.unknown);
    detailEl.textContent = 'Could not parse the page URL.';
    return;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    setStatus(statusEl, 'unknown', STATUS_TEXT.unknown);
    detailEl.textContent = `This is not an HTTP(S) page (${parsed.protocol}//).`;
    return;
  }

  hostnameEl.textContent = parsed.hostname;

  let result;
  try {
    result = await sendMessage({ type: 'check', hostname: parsed.hostname });
  } catch (error) {
    setStatus(statusEl, 'unknown', STATUS_TEXT.unknown);
    detailEl.textContent = error.message;
    return;
  }

  render(result);
}

document.addEventListener('DOMContentLoaded', () => {
  el('version').textContent = `v${getManifest().version}`;
  el('recheck').addEventListener('click', run);
  run();
});
export const EXTENSION_NAME = 'Is It Orange-Clouded?';
export const EXTENSION_DESCRIPTION =
  "Checks whether the current page is served through Cloudflare by resolving its hostname and matching it against Cloudflare's published IP ranges.";
export const GECKO_ID = 'is-it-orange-clouded@example.com';

const ICONS = {
  16: 'icons/icon16.png',
  32: 'icons/icon32.png',
  48: 'icons/icon48.png',
  128: 'icons/icon128.png',
};

function base(version) {
  return {
    manifest_version: 3,
    name: EXTENSION_NAME,
    version,
    description: EXTENSION_DESCRIPTION,
    icons: ICONS,
    action: {
      default_title: EXTENSION_NAME,
      default_popup: 'popup.html',
      default_icon: ICONS,
    },
    permissions: ['activeTab'],
    host_permissions: ['https://cloudflare-dns.com/*', 'https://dns.google/*'],
  };
}

// Chrome requires a service worker; Firefox loads an event page via scripts.
// Both load the same classic-script bundle, so no per-browser module config.
export function chromeManifest(version) {
  return {
    ...base(version),
    background: { service_worker: 'background.js' },
  };
}

export function firefoxManifest(version) {
  return {
    ...base(version),
    background: { scripts: ['background.js'] },
    browser_specific_settings: {
      gecko: {
        id: GECKO_ID,
        strict_min_version: '115.0',
        data_collection_permissions: {
          required: ['none'],
        },
      },
    },
  };
}
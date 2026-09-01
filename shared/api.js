// Minimal promise wrappers over the `chrome` extension API.
// Firefox exposes the Chrome-compatible callback API as `chrome.*`, so these
// wrappers behave identically in both browsers without a polyfill dependency.

const chromeApi = globalThis.chrome;

function lastError() {
  return chromeApi.runtime.lastError;
}

export function getActiveTab() {
  return new Promise((resolve, reject) => {
    chromeApi.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const err = lastError();
      if (err) reject(new Error(err.message));
      else resolve(tabs ? tabs[0] : undefined);
    });
  });
}

export function sendMessage(message) {
  return new Promise((resolve, reject) => {
    chromeApi.runtime.sendMessage(message, (response) => {
      const err = lastError();
      if (err) reject(new Error(err.message));
      else resolve(response);
    });
  });
}

export function onMessage(handler) {
  chromeApi.runtime.onMessage.addListener((message, sender, sendResponse) => {
    Promise.resolve(handler(message, sender))
      .then(sendResponse)
      .catch((error) => {
        const text = error && error.message ? error.message : String(error);
        sendResponse({ status: 'unknown', error: text });
      });
    return true; // keep the sendResponse channel open for async handlers
  });
}

export function getManifest() {
  return chromeApi.runtime.getManifest();
}
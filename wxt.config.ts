import { defineConfig } from "wxt"

export default defineConfig({
  manifestVersion: 3,
  manifest: ({ browser }) => ({
    name: "Is It Orange-Clouded?",
    description:
      "Checks whether the current page is served through Cloudflare by resolving its hostname and matching it against Cloudflare's published IP ranges.",
    permissions: ["activeTab"],
    host_permissions: ["https://cloudflare-dns.com/*", "https://dns.google/*"],
    ...(browser === "firefox" && {
      browser_specific_settings: {
        gecko: {
          id: "is-it-orange-clouded@example.com",
          strict_min_version: "115.0",
          data_collection_permissions: { required: ["none"] }
        }
      }
    })
  }),
  zip: { artifactTemplate: "{{name}}-{{browser}}-v{{version}}.zip" },
  vite: () => ({ build: { modulePreload: false } })
})

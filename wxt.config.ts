import { defineConfig } from "wxt"

export default defineConfig({
  manifestVersion: 3,
  manifest: ({ browser }) => ({
    name: "Is It Orange-Clouded?",
    description:
      "Checks if the current page is behind Cloudflare's reverse proxy by matching resolved IP records against Cloudflare's ranges.",
    permissions: ["activeTab"],
    ...(browser === "firefox" && {
      browser_specific_settings: {
        gecko: {
          id: "is-it-orange-clouded@example.com",
          // data_collection_permissions needs Firefox 140+
          strict_min_version: "140.0",
          data_collection_permissions: { required: ["none"] }
        },
        // data_collection_permissions needs Firefox for Android 142+
        gecko_android: { strict_min_version: "142.0" }
      }
    })
  }),
  zip: { artifactTemplate: "{{name}}-{{browser}}-v{{version}}.zip" },
  vite: () => ({ build: { modulePreload: false } })
})

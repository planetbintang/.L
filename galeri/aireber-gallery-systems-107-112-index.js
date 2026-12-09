/* AIREBER Gallery System Registry — JavaScript source, no JSON file required. */
(function (root) {
  "use strict";

  const registry = Object.freeze({
    name: "AIREBER Gallery Runtime",
    version: "1.0.0",
    scope: "galeri",
    storage: Object.freeze({
      engine: "IndexedDB",
      database: "AIREBER_GALLERY",
      scope: "local-device",
      serverBackendConnected: false
    }),
    systems: Object.freeze([
      {
        id: 107,
        name: "REIC Form System",
        state: "partial-active",
        capabilities: ["media MIME validation", "file size validation"],
        requiresBackend: ["server-side form validation for privileged changes"]
      },
      {
        id: 108,
        name: "REIC Notification System",
        state: "active-client",
        capabilities: ["success/info/warning/error event notifications", "activity events"]
      },
      {
        id: 109,
        name: "REIC Access Control System",
        state: "backend-required",
        capabilities: ["no client-side authorization claim"],
        requiresBackend: ["verified roles", "server-side permission checks", "audit enforcement"]
      },
      {
        id: 110,
        name: "REIC Session System",
        state: "backend-required",
        capabilities: ["no fake session authentication"],
        requiresBackend: ["secure cookies", "session rotation", "server logout", "CSRF protection"]
      },
      {
        id: 111,
        name: "AIREBER Database System",
        state: "active-local",
        capabilities: ["IndexedDB schema", "media metadata", "activity records", "settings"]
      },
      {
        id: 112,
        name: "AIREBER Media Storage System",
        state: "active-local",
        capabilities: ["binary media persistence", "list/search", "trash", "restore", "permanent delete"]
      }
    ]),
    compatibilityFormats: ["AE", "EA", "AEEA", "IEJE", "NZ"],
    notes: [
      "Client-side persistence is per browser/device and is not synchronized between users.",
      "GitHub Pages does not provide a private database or authentication backend.",
      "Production authorization and cross-device storage require a separately deployed backend."
    ]
  });

  root.AIREBERGalleryRegistry = registry;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = registry;
  }
})(typeof window !== "undefined" ? window : globalThis);

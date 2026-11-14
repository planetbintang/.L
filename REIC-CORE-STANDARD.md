# REIC Core — Ocean Elite

Status: core foundation activated on the canonical root document (index.reic) on branch io.

## Source format

- .reic: HTML-compatible REIC document or JSON manifest.
- .reicss: CSS-compatible REIC style module.
- .reicjs: ECMAScript module for runtime behavior, imports and exports.
- Browser compatibility is provided by fetching .reicjs as text and importing it as a JavaScript module. This avoids relying on custom MIME support for GitHub Pages.

## Layer model

1. Foundation — runtime and capability detection.
2. Design system — Ocean Elite tokens, surfaces, focus and motion.
3. Components — reusable UI contracts.
4. Application — page and desktop behavior.
5. Integration — HTTP/API/data adapters.
6. Observability — status, audit and diagnostics.

## Syntax profile registry

reic-core.reicjs defines 50 semantic families and 4,096 deterministic profile identifiers per family (204,800 profile identifiers total). Profiles are resolved and paginated on demand; they are not 204,800 separately generated source files and do not imply 212,992 independent executable language grammars.

Public API:

- REICCore.inspect() — version, family count, profile count and registered modules.
- REICCore.resolve('REIC.COMPONENT.0001') — validate and resolve a profile identifier.
- REICCore.list({ family, offset, limit }) — page through identifiers.
- REICCore.register(name, definition) — register a named module contract.
- REICCore.activate() — activate the shared root design layer.


## Component registry contract (REIC Core 2.1)

A registered component has a stable kebab-case name, an explicit version, and a lifecycle status:

- `stable`: supported public contract.
- `experimental`: usable but subject to change; this is the default.
- `deprecated`: retained for compatibility and scheduled for removal only through a documented migration.

The optional contract arrays are `props`, `events`, `state`, and `dependencies`. They are copied and frozen when registered. A name can be registered only once per runtime; duplicate registration throws instead of silently replacing the existing component. Invalid status, version, or contract-array types are rejected.

Example:

```js
REICCore.register("media-card", {
  version: "1.0.0",
  status: "stable",
  props: ["src", "alt", "title"],
  events: ["open", "remove"],
  state: ["loading", "error"],
  dependencies: []
});

const check = REICCore.validateProps(["src", "alt"], {
  src: "/media/example.webp",
  alt: "Contoh media"
});
// check.valid === true
```

The registry stores metadata and contracts; it does not automatically render a component or load its dependencies. A page must explicitly implement and test the component behavior. Use `REICCore.list({ family, offset, limit })` for bounded catalog pages; the runtime generates only the requested page.

## Compatibility and migration

This is a compatibility-first foundation, not a blind mass rewrite. Existing HTML/CSS/JS files remain in place until each page/module has been mapped, converted, and tested. Renaming all files or replacing their contents without dependency analysis would break script loading, routes, integrations, and generated GitHub Pages output.

Use paired .reic, .reicss, and .reicjs modules for new or deliberately migrated components. Keep generated HTML/CSS/JS outputs compatible with the current Pages build process. Do not add placeholder files or repetitive filler to inflate counts.

## Validation

After each migration batch, run the repository's existing REIC audits and Pages build checks. Verify both the source document and generated index.html, then inspect the latest Pages workflow for the exact commit being released.

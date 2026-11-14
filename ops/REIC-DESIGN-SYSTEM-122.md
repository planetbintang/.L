# REIC Design System — Prompt 122

Status: implemented as a backward-compatible extension to the existing shared stylesheet.

## Existing visual language audited
- Ocean Elite foundation: deep ocean blue, cool white, restrained glass surfaces.
- White-to-ocean accent layer: blue accent gradient and visible focus treatment.
- RILE global theme: dark midnight-blue surfaces and square geometry.
- Square/rectangular UI stylesheet: zero-radius controls and panels.
- Galeri and VMDESKTOPREIC still carry page-local styles; they are not forcibly normalized by this change.

## Shared tokens added
The `reic-core.reicss` extension adds:
- Spacing scale: 4, 8, 12, 16, 24, 32 px.
- Typography scale: 12, 14, 16, 20, 28 px plus responsive display sizing.
- Layout widths: 1440 px content maximum, 264 px sidebar, 64 px compact sidebar.
- Square control and panel geometry.
- Shared border, raised shadow, duration and easing tokens.

## Opt-in component contracts
- `data-reic-container`: centered responsive content width.
- `data-reic-sidebar` and `data-collapsed="true"`: full/compact sidebar width.
- `data-reic-card`: standard panel surface.
- `data-reic-state="empty"` / `"error"`: consistent feedback region.
- Existing `.reic-sidebar`, `.reic-container`, `.reic-card`, and `.reic-empty` classes are also supported.

## Accessibility and responsive behavior
- Keyboard focus is visible with a 2 px outline and offset.
- Disabled controls are visually distinct and non-interactive by convention.
- Inputs share a minimum 36 px control height.
- Sidebar and content widths adapt below 760 px.
- Reduced-motion preferences disable nonessential transitions and smooth scrolling.

## Compatibility and limits
- All new component rules are gated by `html[data-reic-active="true"]`; existing pages without activation are unaffected.
- Existing CSS files and page-local styling are preserved.
- This change does not claim that every page has migrated to the shared components. Galeri and VMDESKTOPREIC remain follow-up migration targets.
- No authentication, data, API, or production configuration was changed.

## Validation
- Source stylesheet fetched from the feature branch before update; update used its current blob SHA.
- Patch is additive and scoped to the REIC activation attribute.
- Manual review: balanced CSS blocks, valid custom-property declarations, media queries closed.
- Browser, contrast-ratio automation, and responsive screenshot tests were not available in this GitHub-only step; those remain release gates.

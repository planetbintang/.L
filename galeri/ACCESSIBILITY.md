# GALERI accessibility and responsive UX

## Changes applied in Prompt 084

- Added a visible-on-focus skip link to the primary content landmark.
- Added a stable `main#mainContent` target and keyboard focus target.
- Added a global high-visibility keyboard focus ring.
- Raised common interactive controls to a 44px minimum target height.
- Added explicit polite live announcements for upload status.
- Connected the media viewer dialog to its description.
- Added reduced-motion and forced-colors support, plus touch-device hover handling.
- Preserved existing responsive breakpoints and mobile layout rules.

## Manual validation checklist

- [ ] Keyboard-only: skip link, sidebar, navigation, category filters, cards, forms, viewer, and close controls.
- [ ] Screen reader: landmark navigation, heading order, form labels, live upload status, dialog title/description.
- [ ] Zoom: 200% and 400% without loss of content or two-dimensional scrolling for ordinary content.
- [ ] Contrast: verify text, controls, focus indicators, and disabled/error states against WCAG 2.2 AA.
- [ ] Touch: verify target spacing and 44px target height on phone and tablet.
- [ ] Motion: verify reduced-motion preference disables nonessential transitions and smooth scrolling.
- [ ] Responsive: verify widths 320, 375, 680, 768, 950, 1280px and landscape orientation.
- [ ] Screen reader/browser combinations: NVDA + Firefox/Chrome, VoiceOver + Safari, TalkBack + Chrome.

## Known gaps requiring a browser/accessibility audit

This source-only pass does not establish WCAG conformance. A real browser and assistive-technology audit is still required. In particular, verify focus trapping/restoration for the media viewer, sidebar focus management and inert background behavior, dynamic card names, error association for every field, contrast in both themes, and keyboard operation of all dynamically generated controls. Do not mark the checklist complete without that audit.

## Acceptance and release status

Static changes are committed on the development branch. No automated browser, screen-reader, contrast, or zoom test was executed in this pass. GitHub Pages remains static hosting; accessibility improvements do not activate backend functions.

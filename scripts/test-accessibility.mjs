import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../galeri/index.html", import.meta.url), "utf8");
assert.match(html, /<html lang="id">/i, "Document language must be declared");
assert.match(html, /class="skip-link" href="#mainContent"/, "Skip link must target main content");
assert.match(html, /<main id="mainContent" tabindex="-1">/, "Primary content landmark must be keyboard focusable");
assert.match(html, /:focus-visible/, "Visible keyboard focus styles must exist");
assert.match(html, /prefers-reduced-motion:reduce/, "Reduced motion support must exist");
assert.match(html, /forced-colors:active/, "Forced-colors support must exist");
assert.match(html, /id="uploadStatus" role="status" aria-live="polite"/, "Upload feedback must be announced politely");
assert.match(html, /id="mediaViewer" role="dialog" aria-modal="true" aria-labelledby="viewerTitle" aria-describedby="viewerDescription"/, "Media viewer must expose accessible dialog naming and description");
assert.match(html, /min-height:44px/, "Interactive target minimum height must be declared");
console.log("Accessibility source checks passed. Manual browser and assistive-technology audit is still required.");

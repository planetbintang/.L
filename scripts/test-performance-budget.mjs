import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../galeri/index.html", import.meta.url), "utf8");
const inlineJs = [...html.matchAll(/<script\\b(?![^>]*\\bsrc=)[^>]*>([\\s\\S]*?)<\\/script>/gi)]
  .reduce((total, match) => total + match[1].length, 0);
const inlineCss = [...html.matchAll(/<style\\b[^>]*>([\\s\\S]*?)<\\/style>/gi)]
  .reduce((total, match) => total + match[1].length, 0);
const images = [...html.matchAll(/<img\\b[^>]*>/gi)].map(match => match[0]);

assert.ok(html.length <= 110_000, `HTML source budget exceeded: ${html.length}`);
assert.ok(inlineJs <= 40_000, `Inline JavaScript budget exceeded: ${inlineJs}`);
assert.ok(inlineCss <= 50_000, `Inline CSS budget exceeded: ${inlineCss}`);
assert.ok(images.length > 0, "Expected gallery image elements");
for (const [index, image] of images.entries()) {
  assert.match(image, /\\bloading=["']lazy["']/i, `Image ${index + 1} must lazy-load`);
  assert.match(image, /\\bdecoding=["']async["']/i, `Image ${index + 1} must decode asynchronously`);
}
assert.match(html, /preload=['"]metadata['"]/, "Video cards should avoid eager full-media downloads");
console.log(JSON.stringify({
  status: "passed",
  htmlCharacters: html.length,
  inlineJavaScriptCharacters: inlineJs,
  inlineCssCharacters: inlineCss,
  lazyAsyncImages: images.length,
  note: "Static regression guard only; run Lighthouse and real-device profiling separately."
}, null, 2));

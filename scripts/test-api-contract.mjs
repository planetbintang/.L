import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const spec = JSON.parse(await readFile(new URL("../api/openapi.json", import.meta.url), "utf8"));
assert.equal(spec.openapi, "3.1.0");
assert.equal(spec.info.version, "1.0.0");
const expected = [
  "GET /api/v1/health",
  "POST /api/v1/register",
  "POST /api/v1/login",
  "POST /api/v1/logout",
  "GET /api/v1/me",
  "GET /api/v1/files",
  "POST /api/v1/files",
  "GET /api/v1/files/{fileId}/content",
  "DELETE /api/v1/files/{fileId}/content",
  "GET /api/v1/public/media"
];
const actual = Object.entries(spec.paths).flatMap(([path, methods]) =>
  Object.keys(methods).map(method => method.toUpperCase() + " " + path)
);
for (const route of expected) assert.ok(actual.includes(route), `Missing API route: ${route}`);
for (const route of ["/api/v1/logout", "/api/v1/me", "/api/v1/files", "/api/v1/files/{fileId}/content"]) {
  const operation = spec.paths[route].get ?? spec.paths[route].post;
  assert.ok(operation.security?.length, `Expected session security on ${route}`);
}
assert.ok(spec.components.schemas.Error.properties.error);
assert.equal(spec.servers[0].url.startsWith("https://"), true);

const media = spec.components.schemas.MediaIntake;
for (const field of ["originalName", "title", "altText", "mimeType", "sizeBytes", "checksumSha256", "status"]) {
  assert.ok(media.required.includes(field), `Missing required media field: ${field}`);
}
assert.equal(media.properties.sizeBytes.maximum, 52428800);
assert.deepEqual(media.properties.status.enum, ["draft"]);
assert.ok(spec.paths["/api/v1/files"].post.security?.length, "Media intake must require a session");
assert.ok(spec.paths["/api/v1/files/{fileId}/content"].delete.security?.length, "Deletion must require a session");
assert.ok(spec.components.schemas.UploadIntent.properties.expiresAt, "Upload URL must have an expiry");

console.log(`API contract OK: ${actual.length} operations checked.`);

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const spec = JSON.parse(await readFile(new URL("../api/openapi.json", import.meta.url), "utf8"));
const security = await readFile(new URL("../api/SECURITY.md", import.meta.url), "utf8");
const errors = spec.components.schemas.Error.properties;
assert.ok(errors.code && errors.requestId, "Safe error contract must include stable code and request correlation ID");
assert.match(spec.components.securitySchemes.sessionCookie.description, /Secure.*HttpOnly.*SameSite/s);
assert.match(spec.components.securitySchemes.sessionCookie.description, /__Host-pb_session/);
for (const path of ["/api/v1/logout", "/api/v1/files", "/api/v1/files/{fileId}/content"]) {
  const operation = path.endsWith("/content") ? spec.paths[path].delete : spec.paths[path].post;
  assert.ok(operation.security?.length, `${path} must require session authentication`);
  assert.ok(operation.parameters?.some(p => p.name === "X-CSRF-Token" && p.required),
    `${path} must require a CSRF header`);
}
for (const path of ["/api/v1/register", "/api/v1/login"]) {
  const op = spec.paths[path].post;
  assert.ok(op.responses["429"], `${path} must define rate-limit response`);
  assert.ok(op.responses["503"], `${path} must define temporary failure response`);
}
for (const route of ["/api/v1/files/{fileId}/submit-review", "/api/v1/files/{fileId}/review",
  "/api/v1/files/{fileId}/publish", "/api/v1/files/{fileId}/unpublish", "/api/v1/files/{fileId}/restore"]) {
  const op = spec.paths[route].post;
  assert.ok(op.security?.length, `${route} must require session auth`);
  assert.ok(op.parameters?.some(p => p.name === "X-CSRF-Token" && p.required),
    `${route} must require CSRF`);
}
for (const topic of ["Argon2id", "HttpOnly", "SameSite", "CSRF", "session", "rate limit", "CSP",
  "secret manager", "incident", "GitHub Pages", "REICDB", "rollback"]) {
  assert.ok(security.toLowerCase().includes(topic.toLowerCase()), `Security guide missing: ${topic}`);
}
assert.match(security, /Belum tersedia\/terbukti/);
console.log("Security contract OK: session, CSRF, safe errors, rate-limit responses, and operational guidance checked.");

/** REIC Application Engine — Interaction Controller
 * Pure, side-effect-free adapter. No DOM, fetch, filesystem, eval, or secret access.
 */
export const SYSTEM_ID = 32;
export const SURFACE = "workspace-state";
export function normalize32Interaction(input = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, systemId: SYSTEM_ID, error: "invalid-input" };
  }
  const action = typeof input.action === "string" ? input.action : "view";
  const allowed = new Set(["view", "select", "filter", "open", "close", "preview", "approve", "reset"]);
  if (!allowed.has(action)) return { ok: false, systemId: SYSTEM_ID, error: "unsupported-action" };
  const label = typeof input.label === "string" ? input.label.trim().slice(0, 160) : "";
  const status = ["idle", "loading", "ready", "empty", "error", "blocked"].includes(input.status) ? input.status : "idle";
  return { ok: true, systemId: SYSTEM_ID, surface: SURFACE, action, label, status };
}

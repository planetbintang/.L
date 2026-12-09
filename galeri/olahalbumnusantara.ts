export const REIC = {
  shell: "REIC.Shell",
  login: "REIC.Auth.Login",
  register: "REIC.Auth.Register",
  profile: "REIC.Profile.Card",
  overview: "REIC.Dashboard.Overview",
  privateFiles: "REIC.Storage.FileManager",
  mediaLibrary: "REIC.Media.Library",
  mediaUploader: "REIC.Media.Uploader",
  workflowStatus: "REIC.Workflow.Status",
  submitReview: "REIC.Workflow.SubmitReview",
  publish: "REIC.Workflow.Publish",
  notification: "REIC.System.Notification",
  accessGuard: "REIC.System.AccessGuard",
  loading: "REIC.System.Loading",
} as const;

export type REICComponentId = typeof REIC[keyof typeof REIC];
export const REIC_CONTRACT_VERSION = "planetbintang.reic.components/v1";

export function reicComponent(id: REICComponentId) {
  return { "data-reic-component": id, "data-reic-contract": REIC_CONTRACT_VERSION } as const;
}

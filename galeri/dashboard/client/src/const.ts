export const API_BASE = (() => {
  const configured = window.PB_GALERI_API_URL || window.__MANUS_CONFIG__?.apiUrl || "";
  return configured.replace(/\\/+$/, "");
})();

export const startLogin = () => {
  window.location.href = "/.L/galeri/dashboard/";
};

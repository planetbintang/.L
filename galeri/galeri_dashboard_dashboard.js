(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const menuSearch = $("#menuSearch");
  const menuCards = $$(".menu-card");
  const syncStatus = $("#syncStatus");
  const mediaCount = $("#mediaCount");
  const categoryCount = $("#categoryCount");

  function filterMenus() {
    const query = (menuSearch.value || "").trim().toLocaleLowerCase("id");
    let visible = 0;
    menuCards.forEach((card) => {
      const matches = !query || (card.dataset.menu || "").includes(query);
      card.hidden = !matches;
      if (matches) visible += 1;
    });
    syncStatus.dataset.menuResult = `${visible} menu cocok dengan pencarian.`;
  }

  function setSync(message, state) {
    syncStatus.textContent = message;
    syncStatus.dataset.state = state || "";
  }

  async function syncExistingGallery() {
    setSync("Memeriksa katalog existing dari ../index.html…", "loading");
    try {
      const response = await fetch("../index.html", { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const html = await response.text();
      const documentFromGallery = new DOMParser().parseFromString(html, "text/html");
      const media = documentFromGallery.querySelectorAll("#feed .tile").length;
      const categories = documentFromGallery.querySelectorAll("#kategori button[data-category]").length;
      mediaCount.textContent = String(media || "—");
      categoryCount.textContent = String(categories || "—");
      setSync(`Sinkron dengan galeri existing: ${media} media, ${categories} kategori, dan link menu aktif. Dashboard ini tidak membuat katalog duplikat.`, "ok");
    } catch (error) {
      mediaCount.textContent = "—";
      categoryCount.textContent = "—";
      setSync(`Dashboard siap dalam mode static. Katalog existing akan dibuka langsung melalui link menu. (${error.message})`, "warn");
    }
  }

  menuSearch.addEventListener("input", filterMenus);
  $("#refreshStatus").addEventListener("click", syncExistingGallery);
  syncExistingGallery();
})();

"use strict";
(() => {
  const MENU = "058";
  const STORE = "planetbintang:galeri:058:aireber:v1";
  const FEATURE = "optimization";
  const $ = (selector) => document.querySelector(selector);
  const form = $("#editor");
  const nameField = $("#name");
  const categoryField = $("#category");
  const notesField = $("#notes");
  const queryField = $("#query");
  const filterField = $("#filter");
  const recordsNode = $("#records");
  const statusNode = $("#status");
  const totalNode = $("#total");
  const countNode = $("#count");
  let records = [];
  let editingId = null;

  function load() {
    try {
      const stored = localStorage.getItem(STORE);
      const parsed = stored ? JSON.parse(stored) : [];
      records = Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      records = [];
      statusNode.textContent = "Data lokal tidak dapat dibaca; daftar baru dimulai.";
    }
  }

  function persist(message = "Perubahan tersimpan pada penyimpanan lokal AIREBER.") {
    try {
      localStorage.setItem(STORE, JSON.stringify(records));
      statusNode.textContent = message;
      render();
    } catch (error) {
      statusNode.textContent = "Penyimpanan penuh atau tidak tersedia pada browser ini.";
    }
  }

  function makeId() {
    return globalThis.crypto && crypto.randomUUID
      ? crypto.randomUUID()
      : "g058-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function changeStatus(id, value) {
    records = records.map((record) => record.id === id
      ? { ...record, status: value, updatedAt: new Date().toISOString() }
      : record);
    persist("Status data diperbarui.");
  }

  function removeRecord(id) {
    const target = records.find((record) => record.id === id);
    if (!target || !window.confirm("Hapus data '" + target.name + "' dari daftar lokal?")) return;
    records = records.filter((record) => record.id !== id);
    persist("Data dihapus dari penyimpanan lokal.");
  }

  function editRecord(record) {
    editingId = record.id;
    nameField.value = record.name;
    categoryField.value = record.category || "";
    notesField.value = record.notes || "";
    $("#form-title").textContent = "Ubah data galeri";
    $("#save").textContent = "Simpan perubahan";
    nameField.focus();
  }

  function render() {
    const q = queryField.value.trim().toLocaleLowerCase("id");
    const filter = filterField.value;
    const visible = records.filter((record) => {
      const text = [record.name, record.category, record.notes].join(" ").toLocaleLowerCase("id");
      return (!q || text.includes(q)) && (filter === "all" || record.status === filter);
    });
    recordsNode.replaceChildren();
    totalNode.textContent = String(records.length);
    countNode.textContent = visible.length + " dari " + records.length + " item";
    if (!visible.length) {
      recordsNode.append(element("p", "empty", "Belum ada data yang cocok. Tambahkan data melalui formulir di atas."));
      return;
    }
    visible.forEach((record) => {
      const card = element("article", "record");
      card.append(element("h3", "", record.name));
      card.append(element("span", "pill", (record.category || "Tanpa kategori") + " · " + record.status));
      if (record.notes) card.append(element("p", "", record.notes));
      const meta = new Date(record.updatedAt || record.createdAt);
      card.append(element("p", "", "Diperbarui: " + (Number.isNaN(meta.getTime()) ? "—" : meta.toLocaleString("id-ID"))));
      const actions = element("div", "actions");
      const edit = element("button", "secondary", "Ubah");
      edit.type = "button";
      edit.addEventListener("click", () => editRecord(record));
      const review = element("button", "secondary", record.status === "review" ? "Aktifkan" : "Tinjau");
      review.type = "button";
      review.addEventListener("click", () => changeStatus(record.id, record.status === "review" ? "active" : "review"));
      const archive = element("button", "secondary", "Arsip");
      archive.type = "button";
      archive.addEventListener("click", () => changeStatus(record.id, record.status === "archived" ? "active" : "archived"));
      const remove = element("button", "danger", "Hapus");
      remove.type = "button";
      remove.addEventListener("click", () => removeRecord(record.id));
      actions.append(edit, review, archive, remove);
      card.append(actions);
      recordsNode.append(card);
    });
  }

  function resetForm() {
    editingId = null;
    form.reset();
    $("#form-title").textContent = "Tambah data galeri";
    $("#save").textContent = "Simpan data";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = nameField.value.trim();
    if (!name) {
      statusNode.textContent = "Nama item wajib diisi.";
      nameField.focus();
      return;
    }
    const now = new Date().toISOString();
    if (editingId) {
      records = records.map((record) => record.id === editingId
        ? { ...record, name, category: categoryField.value.trim(), notes: notesField.value.trim(), updatedAt: now }
        : record);
      persist("Data berhasil diperbarui.");
    } else {
      records.unshift({
        id: makeId(), name, category: categoryField.value.trim(),
        notes: notesField.value.trim(), status: "active",
        createdAt: now, updatedAt: now, feature: FEATURE
      });
      persist("Data baru berhasil ditambahkan.");
    }
    resetForm();
  });

  $("#cancel").addEventListener("click", resetForm);
  queryField.addEventListener("input", render);
  filterField.addEventListener("change", render);
  $("#export").addEventListener("click", () => {
    const columns = ["name", "category", "notes", "status", "createdAt", "updatedAt"];
    const quote = (value) => '"' + String(value ?? "").replaceAll('"', '""') + '"';
    const csv = [columns.join(","), ...records.map((record) => columns.map((key) => quote(record[key])).join(","))].join("\r\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "galeri-058-aireber.csv";
    link.click();
    URL.revokeObjectURL(url);
    statusNode.textContent = "Ekspor CSV disiapkan.";
  });

  load();
  render();
  statusNode.textContent = "Sistem 058 aktif · fitur optimization · penyimpanan AIREBER lokal.";
})();

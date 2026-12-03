/* PlanetBintang REIC File Type Registry
 * Shared browser/device-app contract. GitHub Pages cannot register native OS file associations;
 * the REIC File Manager and browser integrations consume this registry.
 */
(() => {
  'use strict';
  const definitions = {
    '.reic':   { label: 'REIC HTML Document', canonical: '.html', mime: 'text/html', kind: 'document', preview: 'html' },
    '.reicss': { label: 'REIC Style Sheet', canonical: '.css', mime: 'text/css', kind: 'stylesheet', preview: 'code' },
    '.reicjs': { label: 'REIC JavaScript', canonical: '.reicjs', mime: 'text/javascript', kind: 'script', preview: 'code' },
    '.reicdb': { label: 'REIC Database', canonical: '.db', mime: 'application/vnd.planetbintang.reic-db+json', kind: 'database', preview: 'data' },
    '.reicg':  { label: 'REIC Text / Configuration', canonical: '.txt', mime: 'text/plain; charset=utf-8', kind: 'text', preview: 'text' },
    '.aeea':  { label: 'REIC Dual Layer Layout', canonical: '.json', mime: 'application/json', kind: 'layer-layout', preview: 'data' },
    '.ae':    { label: 'REIC Upper Left Overlay', canonical: '.html', mime: 'text/html', kind: 'layer-template', preview: 'html' },
    '.ea':    { label: 'REIC Lower Right Overlay', canonical: '.html', mime: 'text/html', kind: 'layer-template', preview: 'html' },
    '.ieje':  { label: 'REIC Layer Transition Map', canonical: '.json', mime: 'application/json', kind: 'layer-transition', preview: 'data' },
    '.nz':    { label: 'REIC Core Background Style', canonical: '.css', mime: 'text/css', kind: 'stylesheet', preview: 'code' }
  };
  const aliases = Object.freeze({
    '.html': '.reic', '.htm': '.reic',
    '.css': '.reicss',
    '.db': '.reicdb',
    '.txt': '.reicg'
  });
  const normalize = value => String(value || '').trim().toLowerCase();
  const extensionOf = name => {
    const clean = String(name || '').split(/[?#]/, 1)[0];
    const dot = clean.lastIndexOf('.');
    return dot < 0 ? '' : clean.slice(dot).toLowerCase();
  };
  const resolve = nameOrExtension => {
    const value = normalize(nameOrExtension);
    const ext = value.startsWith('.') ? value : extensionOf(value);
    const key = definitions[ext] ? ext : aliases[ext];
    return key ? Object.freeze({ extension: key, ...definitions[key] }) : null;
  };
  const read = async file => {
    const type = resolve(file?.name || file?.type);
    if (!type) throw new TypeError('Format file REIC tidak dikenal.');
    return { type, name: file.name || 'untitled' + type.extension, text: await file.text() };
  };
  const download = (name, content) => {
    const type = resolve(name);
    if (!type) throw new TypeError('Format file REIC tidak dikenal.');
    const blob = new Blob([content], { type: type.mime });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url; anchor.download = name; anchor.hidden = true;
    document.body.append(anchor); anchor.click(); anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const accept = Object.keys(definitions).join(',');
  const api = Object.freeze({
    version: '1.0.0',
    definitions: Object.freeze(definitions),
    aliases,
    accept,
    resolve,
    extensionOf,
    read,
    download,
    isSupported: name => Boolean(resolve(name)),
    list: () => Object.entries(definitions).map(([extension, value]) => ({ extension, ...value }))
  });
  Object.defineProperty(window, 'PBFileTypes', { value: api, configurable: false, writable: false });
  document.documentElement.dataset.reicFileTypes = 'ready';
  window.dispatchEvent(new CustomEvent('planetbintang:file-types-ready', { detail: { version: api.version, count: Object.keys(definitions).length } }));
})();

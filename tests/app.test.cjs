const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const C = require('../dist/core.js');

// Small controller fixture, not a browser or layout/accessibility test.
function page(language = 'ru') {
  const elements = new Map(), downloads = [], blobs = new Map();
  class Element {
    constructor(tag = 'div', attrs = '') {
      this.tagName = tag.toUpperCase(); this.value = ''; this.textContent = '';
      this.hidden = /\bhidden\b/.test(attrs); this.checked = false; this.files = [];
      this.listeners = new Map(); this.dataset = {}; this.classList = { toggle() {} };
    }
    set innerHTML(html) {
      this.html = html;
      if (this.tagName === 'SELECT') {
        const options = [...html.matchAll(/<option value="([^"]*)"([^>]*)>/g)];
        this.value = (options.find(m => /\bselected\b/.test(m[2])) || options[0])?.[1] || '';
      }
    }
    get innerHTML() { return this.html || ''; }
    querySelectorAll() { return []; }
    addEventListener(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, []);
      this.listeners.get(type).push(fn);
    }
    async dispatch(type) {
      for (const fn of this.listeners.get(type) || []) await fn({ target: this });
      await new Promise(setImmediate);
    }
    click() { downloads.push({ name: this.download, blob: blobs.get(this.href) }); }
    remove() {}
    focus() {}
    scrollIntoView() {}
  }
  const html = fs.readFileSync(path.join(__dirname, '../dist/index.html'), 'utf8');
  for (const m of html.matchAll(/<([\w-]+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)) {
    elements.set(m[3], new Element(m[1], m[2]));
  }
  function get(id) {
    assert.ok(elements.has(id), `Missing #${id} in the real HTML`);
    return elements.get(id);
  }
  for (const side of ['old', 'new']) {
    get(`${side}-encoding`).value = 'utf-8'; get(`${side}-delimiter`).value = 'auto';
  }
  const context = vm.createContext({
    window: { PriceLensCore: C }, location: { search: `?lang=${language}` },
    document: { getElementById: get, querySelectorAll: () => [], documentElement: {},
      createElement: tag => new Element(tag), body: { appendChild() {} } },
    URLSearchParams, TextDecoder, Blob,
    URL: { createObjectURL(blob) { const key = `blob:${blobs.size}`; blobs.set(key, blob); return key; }, revokeObjectURL() {} },
    setTimeout: fn => { fn(); return 0; }
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../dist/app.js'), 'utf8'), context);
  return {
    get, downloads,
    click: id => get(id).dispatch('click'),
    async confirm() { get('confirm-basis').checked = true; await get('confirm-basis').dispatch('change'); },
    async file(side, text, name = `${side}.csv`) {
      const bytes = new TextEncoder().encode(text);
      get(`${side}-file`).files = [{ name, size: bytes.length, arrayBuffer: async () => bytes.buffer }];
      await get(`${side}-file`).dispatch('change');
    }
  };
}

for (const language of ['ru', 'en']) test(`one click opens a fictional demo report (${language})`, async () => {
  const p = page(language);
  assert.equal(p.get('results').hidden, true);
  assert.equal(p.get('compare').disabled, true);
  await p.click('demo');
  assert.equal(p.get('results').hidden, false);
  assert.equal(p.get('confirm-basis').checked, false);
  assert.match(p.get('result-caption').textContent, /Демо-результат|Demo result/);
  assert.match(p.get('summary').innerHTML, /<strong>2<\/strong>/);
  assert.match(p.get('result-body').innerHTML, /001/);
});

test('scrolling and focus failures cannot discard a completed demo report', async () => {
  const p = page();
  p.get('results').scrollIntoView = () => { throw new Error('Unavailable scrolling'); };
  p.get('results-heading').focus = () => { throw new Error('Unavailable focus'); };
  await p.click('demo');
  assert.equal(p.get('results').hidden, false);
  assert.equal(p.get('global-message').hidden, true);
});

const own = price => `SKU;Name;Price;Currency;Unit;Pack\n001;Real product;${price};RUB;шт;1`;

test('a user file cannot be compared against a leftover demo file', async () => {
  const p = page();
  await p.click('demo'); await p.file('old', own('10')); await p.confirm(); await p.click('compare');
  assert.equal(p.get('results').hidden, true);
  assert.equal(p.get('global-message').hidden, false);
  assert.match(p.get('global-message').textContent, /демонстрационн/i);
  await p.click('export-csv');
  assert.equal(p.downloads.length, 0, 'No stale or mixed report can be exported');
});

test('recalculating sample files keeps fictional provenance in the report', async () => {
  const p = page();
  await p.click('demo'); await p.confirm(); await p.click('compare');
  assert.match(p.get('result-caption').textContent, /Демо-результат/);
  await p.click('export-html');
  assert.match(await p.downloads[0].blob.text(), /Это вымышленные данные/);
});

test('all demo download filenames clearly identify fictional data', async () => {
  const p = page(); await p.click('demo');
  for (const id of ['export-csv', 'export-issues', 'export-html']) await p.click(id);
  assert.equal(p.downloads.length, 3);
  for (const download of p.downloads) assert.match(download.name, /^pricelens-demo-/);
});

test('two user files restore comparison and ordinary export filenames', async () => {
  const p = page(); await p.click('demo');
  await p.file('old', own('10')); await p.file('new', own('12')); await p.confirm(); await p.click('compare');
  assert.equal(p.get('results').hidden, false);
  assert.doesNotMatch(p.get('result-caption').textContent, /Демо-результат/);
  await p.click('export-csv');
  assert.equal(p.downloads[0].name, 'pricelens-comparison.csv');
  const csv = C.parseCSV(await p.downloads[0].blob.text());
  assert.equal(csv.rows.length, 1);
  assert.equal(csv.rows[0].values[0], 'up');
});

test('a rejected upload hides the old report and explains the supported format', async () => {
  const p = page(); await p.click('demo'); await p.file('old', '', 'unsupported.xlsx');
  assert.equal(p.get('results').hidden, true);
  assert.match(p.get('old-message').textContent, /CSV/);
  await p.click('export-html'); assert.equal(p.downloads.length, 0);
});

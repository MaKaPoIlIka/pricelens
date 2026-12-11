(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PriceLensCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const SCALE = 10000n;
  const MAX_ROWS = 25000;
  const MAX_CHARS = 8 * 1024 * 1024;
  function fail(code, extra = {}) { throw Object.assign(new Error(code), { code, ...extra }); }
  function delimiterFor(text) {
    text = text.replace(/^(?:[ \t]*(?:\r\n|\r|\n))+/, '');
    let quoted = false;
    const counts = { ';': 0, ',': 0, '\t': 0 };
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === '"') {
        if (quoted && text[i + 1] === '"') i++;
        else quoted = !quoted;
      } else if (!quoted) {
        if (ch === '\n' || ch === '\r') break;
        if (ch in counts) counts[ch]++;
      }
    }
    const best = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
    if (!counts[best]) fail('NO_DELIMITER');
    return best;
  }
  function parseCSV(input, delimiter = 'auto') {
    if (typeof input !== 'string') fail('INVALID_TEXT');
    if (input.length > MAX_CHARS) fail('FILE_TOO_LARGE');
    let text = input.replace(/^\uFEFF/, '');
    let line = 1;
    const sep = text.match(/^sep=([;,\t])\r?\n/i);
    if (sep) { if (delimiter === 'auto') delimiter = sep[1]; text = text.slice(sep[0].length); line = 2; }
    if (!text.trim()) fail('EMPTY_FILE');
    if (delimiter === 'auto') delimiter = delimiterFor(text);
    if (![',', ';', '\t'].includes(delimiter)) fail('BAD_DELIMITER');
    const rows = [];
    let values = [], field = '', quoted = false, closed = false, rowLine = line;
    function pushField() { values.push(field); field = ''; closed = false; }
    function pushRow() {
      pushField();
      if (values.some(v => v.trim() !== '')) rows.push({ values, line: rowLine });
      values = [];
      if (rows.length > MAX_ROWS + 1) fail('TOO_MANY_ROWS');
    }
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (quoted) {
        if (ch === '"') {
          if (text[i + 1] === '"') { field += '"'; i++; }
          else { quoted = false; closed = true; }
        } else if (ch === '\r' || ch === '\n') {
          if (ch === '\r' && text[i + 1] === '\n') i++;
          field += '\n'; line++;
        } else field += ch;
      } else if (ch === delimiter) pushField();
      else if (ch === '\r' || ch === '\n') {
        pushRow();
        if (ch === '\r' && text[i + 1] === '\n') i++;
        line++; rowLine = line;
      } else if (closed) {
        if (ch !== ' ' && ch !== '\t') fail('AFTER_QUOTE', { line });
      } else if (ch === '"') {
        if (field !== '') fail('UNEXPECTED_QUOTE', { line });
        quoted = true;
      } else field += ch;
    }
    if (quoted) fail('UNCLOSED_QUOTE', { line: rowLine });
    if (field !== '' || values.length || closed) pushRow();
    if (!rows.length) fail('EMPTY_FILE');
    const headers = rows.shift().values.map(x => x.trim());
    if (headers.length < 2) fail('TOO_FEW_COLUMNS');
    if (headers.some(x => !x)) fail('EMPTY_HEADER');
    if (new Set(headers.map(x => x.toLocaleLowerCase())).size !== headers.length) fail('DUPLICATE_HEADER');
    if (!rows.length) fail('NO_DATA');
    return { headers, rows, delimiter };
  }
  function decimal(raw, format = 'comma', allowNegative = false) {
    let value = String(raw ?? '').trim().replace(/[\u00a0\u202f]/g, ' ');
    if (!value) return { error: 'EMPTY_NUMBER' };
    let sign = 1n;
    if (value.startsWith('-')) {
      if (!allowNegative) return { error: 'NEGATIVE_PRICE' };
      sign = -1n; value = value.slice(1);
    }
    let valid;
    if (format === 'comma') valid = /^(?:\d+|\d{1,3}(?: \d{3})+)(?:,\d{1,4})?$/.test(value);
    else if (format === 'point') valid = /^(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,3}(?: \d{3})+)(?:\.\d{1,4})?$/.test(value);
    else return { error: 'BAD_NUMBER_FORMAT' };
    if (!valid) return { error: 'INVALID_NUMBER' };
    value = format === 'comma' ? value.replace(/ /g, '').replace(',', '.') : value.replace(/[ ,]/g, '');
    const parts = value.split('.');
    if (parts[0].length > 13) return { error: 'NUMBER_TOO_LARGE' };
    const scaled = (BigInt(parts[0]) * SCALE + BigInt((parts[1] || '').padEnd(4, '0'))) * sign;
    return { value: scaled };
  }
  function amount(value) {
    if (value === null || value === undefined) return '';
    const n = typeof value === 'bigint' ? value : BigInt(value);
    const abs = n < 0n ? -n : n;
    const tail = String(abs % SCALE).padStart(4, '0').replace(/0+$/, '');
    return (n < 0n ? '-' : '') + String(abs / SCALE) + (tail ? '.' + tail : '');
  }
  function guess(headers, names) {
    const indexes = headers.map((h, i) => names.includes(h.trim().toLocaleLowerCase()) ? i : -1).filter(i => i >= 0);
    return indexes.length === 1 ? indexes[0] : -1;
  }
  function guessMapping(headers) {
    return {
      sku: guess(headers, ['sku', 'артикул', 'код', 'product code', 'item code']),
      price: guess(headers, ['price', 'цена', 'unit price', 'закупочная цена']),
      name: guess(headers, ['name', 'название', 'наименование', 'товар', 'product', 'description']),
      currency: guess(headers, ['currency', 'валюта']),
      unit: guess(headers, ['unit', 'единица', 'ед. изм.', 'единица измерения']),
      pack: guess(headers, ['pack', 'упаковка', 'pack size'])
    };
  }
  function validateMapping(doc, map) {
    for (const key of ['sku', 'price']) {
      if (!Number.isInteger(map[key]) || map[key] < 0 || map[key] >= doc.headers.length) fail('MAPPING_REQUIRED', { field: key });
    }
    const used = [];
    for (const key of ['sku', 'price', 'name', 'currency', 'unit', 'pack']) {
      const index = map[key] ?? -1;
      if (!Number.isInteger(index) || index < -1 || index >= doc.headers.length) fail('BAD_MAPPING', { field: key });
      if (index >= 0) used.push(index);
    }
    if (new Set(used).size !== used.length) fail('MAPPING_REUSED');
  }
  function indexDocument(doc, map, format, side) {
    validateMapping(doc, map);
    const items = new Map(), issues = [], blocked = new Set(), occurrences = new Map();
    const get = (row, key) => (map[key] ?? -1) >= 0 ? (row.values[map[key]] ?? '').trim() : '';
    for (const row of doc.rows) {
      const sku = get(row, 'sku');
      if (sku) {
        if (!occurrences.has(sku)) occurrences.set(sku, []);
        occurrences.get(sku).push(row.line);
      }
      if (row.values.length !== doc.headers.length) {
        issues.push({ side, line: row.line, sku, code: 'COLUMN_COUNT', value: `${row.values.length}/${doc.headers.length}` });
        if (sku) blocked.add(sku);
        continue;
      }
      if (!sku) { issues.push({ side, line: row.line, sku: '', code: 'EMPTY_SKU', value: '' }); continue; }
      const price = decimal(get(row, 'price'), format);
      if (price.error) {
        issues.push({ side, line: row.line, sku, code: price.error, value: get(row, 'price').slice(0, 100) });
        blocked.add(sku); continue;
      }
      let missingMeta = false;
      for (const key of ['currency', 'unit', 'pack']) {
        if ((map[key] ?? -1) >= 0 && !get(row, key)) {
          issues.push({ side, line: row.line, sku, code: 'EMPTY_METADATA', value: key });
          blocked.add(sku); missingMeta = true;
        }
      }
      if (missingMeta) continue;
      items.set(sku, { sku, name: get(row, 'name') || sku, price: price.value,
        currency: get(row, 'currency'), unit: get(row, 'unit'), pack: get(row, 'pack'), line: row.line });
    }
    for (const [sku, lines] of occurrences) {
      if (lines.length > 1) {
        blocked.add(sku);
        issues.push({ side, line: lines.join(', '), sku, code: 'DUPLICATE_SKU', value: String(lines.length) });
      }
    }
    return { items, issues, blocked, occurrences };
  }
  function compare(oldDoc, newDoc, oldMap, newMap, options = {}) {
    if (!options.confirmBasis) fail('CONFIRM_BASIS');
    for (const key of ['currency', 'unit', 'pack']) {
      if (((oldMap[key] ?? -1) >= 0) !== ((newMap[key] ?? -1) >= 0)) fail('PAIR_MAPPING', { field: key });
    }
    const old = indexDocument(oldDoc, oldMap, options.oldFormat || 'comma', 'old');
    const fresh = indexDocument(newDoc, newMap, options.newFormat || 'comma', 'new');
    const blocked = new Set([...old.blocked, ...fresh.blocked]);
    const nameComparable = (oldMap.name ?? -1) >= 0 && (newMap.name ?? -1) >= 0;
    const keys = new Set([...old.occurrences.keys(), ...fresh.occurrences.keys()]);
    const rows = [], counts = { up: 0, down: 0, unchanged: 0, renamed: 0, added: 0, missing: 0, incomparable: 0, excluded: blocked.size };
    for (const sku of keys) {
      if (blocked.has(sku)) continue;
      const a = old.items.get(sku), b = fresh.items.get(sku);
      if (!a && !b) continue;
      let status, delta = null, percent = null, reasons = [];
      if (!a) status = 'added';
      else if (!b) status = 'missing';
      else {
        for (const key of ['currency', 'unit', 'pack']) {
          if (a[key] !== b[key]) reasons.push(key);
        }
        if (reasons.length) status = 'incomparable';
        else {
          delta = b.price - a.price;
          percent = a.price === 0n ? null : Number(delta) * 100 / Number(a.price);
          status = delta > 0n ? 'up' : delta < 0n ? 'down' : nameComparable && a.name !== b.name ? 'renamed' : 'unchanged';
        }
      }
      counts[status]++;
      rows.push({ sku, name: b?.name || a.name, oldName: a?.name || '', status,
        nameChanged: Boolean(a && b && nameComparable && a.name !== b.name),
        oldPrice: a ? amount(a.price) : '', newPrice: b ? amount(b.price) : '',
        delta: delta === null ? '' : amount(delta), percent,
        oldCurrency: a?.currency || '', newCurrency: b?.currency || '',
        oldUnit: a?.unit || '', newUnit: b?.unit || '', oldPack: a?.pack || '', newPack: b?.pack || '',
        oldLine: a?.line || '', newLine: b?.line || '', reasons });
    }
    rows.sort((a, b) => a.sku.localeCompare(b.sku, undefined, { numeric: false }));
    return { rows, counts, issues: [...old.issues, ...fresh.issues], oldRows: oldDoc.rows.length,
      newRows: newDoc.rows.length, excludedSKUs: [...blocked], basis: 'Matched by trimmed, case-sensitive SKU; equal price basis confirmed by user' };
  }
  function safeText(value) {
    const str = String(value ?? '');
    return /^[\s]*[=+\-@]/.test(str) || /^[\t\r\n]/.test(str) ? "'" + str : str;
  }
  function csvCell(value) { return '"' + String(value ?? '').replace(/"/g, '""') + '"'; }
  function exportCSV(result) {
    const headers = ['status', 'sku', 'name', 'old_name', 'old_price', 'new_price', 'delta', 'change_percent',
      'old_currency', 'new_currency', 'old_unit', 'new_unit', 'old_pack', 'new_pack', 'old_row', 'new_row', 'incomparable_fields'];
    const lines = result.rows.map(r => [r.status, safeText(r.sku), safeText(r.name), safeText(r.oldName), r.oldPrice, r.newPrice,
      r.delta, r.percent === null ? '' : r.percent.toFixed(2), safeText(r.oldCurrency), safeText(r.newCurrency),
      safeText(r.oldUnit), safeText(r.newUnit), safeText(r.oldPack), safeText(r.newPack), r.oldLine, r.newLine, r.reasons.join(', ')]);
    return '\uFEFF' + [headers, ...lines].map(row => row.map(csvCell).join(';')).join('\r\n') + '\r\n';
  }
  function exportIssuesCSV(result) {
    const lines = result.issues.map(r => [r.side, safeText(r.line), safeText(r.sku), r.code, safeText(r.value)]);
    return '\uFEFF' + [['file', 'row', 'sku', 'issue', 'value'], ...lines].map(row => row.map(csvCell).join(';')).join('\r\n') + '\r\n';
  }
  return { parseCSV, delimiterFor, decimal, amount, guessMapping, compare, exportCSV, exportIssuesCSV, safeText, MAX_ROWS, MAX_CHARS };
});

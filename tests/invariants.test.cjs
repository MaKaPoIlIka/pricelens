const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const C = require('../dist/core.js');

function compare(a, b) {
  const x = C.parseCSV(a), y = C.parseCSV(b);
  return C.compare(x, y, C.guessMapping(x.headers), C.guessMapping(y.headers), { confirmBasis: true });
}
function freeze(value) {
  if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
}
function random(seed) {
  let state = seed;
  return max => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state % max; };
}
const price = cents => `${Math.floor(cents / 100)},${String(cents % 100).padStart(2, '0')}`;

test('core runs in a browser-like realm without DOM, network or Node imports', () => {
  const context = vm.createContext({});
  vm.runInContext(fs.readFileSync(require.resolve('../dist/core.js'), 'utf8'), context);
  const core = context.PriceLensCore;
  const doc = core.parseCSV('SKU;Price\n001;0,10');
  const map = core.guessMapping(doc.headers);
  assert.equal(core.compare(doc, doc, map, map, { confirmBasis: true }).counts.unchanged, 1);
  assert.equal(core.decimal('123,45').value, 1234500n);
});

test('comparison and exports do not mutate source documents or mappings', () => {
  const a = freeze(C.parseCSV('SKU;Price\n001;1\n002;2'));
  const b = freeze(C.parseCSV('SKU;Price\n001;2\n002;2'));
  const am = freeze(C.guessMapping(a.headers)), bm = freeze(C.guessMapping(b.headers));
  const snapshot = JSON.stringify({ a, b, am, bm });
  const result = C.compare(a, b, am, bm, { confirmBasis: true });
  C.exportCSV(result); C.exportIssuesCSV(result);
  assert.equal(JSON.stringify({ a, b, am, bm }), snapshot);
});

test('seeded price batches preserve exact differences, status counts and input-order independence', () => {
  const next = random(0x50524943);
  for (let batch = 0; batch < 64; batch++) {
    const values = Array.from({ length: 32 }, (_, i) => ({ sku: String(i).padStart(6, '0'),
      before: next(10000000), after: i % 4 === 0 ? null : next(10000000) }));
    for (const row of values) if (row.after === null) row.after = row.before;
    const csv = (key, rows) => 'SKU;Price\n' + rows.map(row => `${row.sku};${price(row[key])}`).join('\n');
    const result = compare(csv('before', values), csv('after', values));
    const reverse = compare(csv('before', [...values].reverse()), csv('after', [...values].reverse()));
    assert.equal(result.rows.length, values.length);
    assert.deepEqual(result.counts, reverse.counts);
    let up = 0, down = 0, unchanged = 0;
    for (const input of values) {
      const row = result.rows.find(r => r.sku === input.sku);
      const other = reverse.rows.find(r => r.sku === input.sku);
      const difference = input.after - input.before;
      const status = difference > 0 ? 'up' : difference < 0 ? 'down' : 'unchanged';
      if (status === 'up') up++; else if (status === 'down') down++; else unchanged++;
      assert.equal(row.status, status);
      assert.equal(C.decimal(row.delta, 'point', true).value, BigInt(difference) * 100n);
      assert.equal(row.delta, other.delta);
      assert.equal(row.status, other.status);
    }
    assert.equal(result.counts.up, up); assert.equal(result.counts.down, down);
    assert.equal(result.counts.unchanged, unchanged); assert.equal(result.counts.excluded, 0);
    assert.equal(Object.values(result.counts).reduce((a, b) => a + b, 0), values.length);
  }
});

test('any duplicate order excludes the SKU instead of choosing a convenient price', () => {
  for (const prices of [['1', '2'], ['2', '1'], ['1', 'ask'], ['ask', '1']]) {
    const bad = 'SKU;Price\n001;' + prices[0] + '\n001;' + prices[1] + '\n002;3';
    const good = 'SKU;Price\n001;4\n002;3';
    for (const [a, b] of [[bad, good], [good, bad]]) {
      const result = compare(a, b);
      assert.deepEqual(result.rows.map(row => row.sku), ['002']);
      assert.equal(result.counts.excluded, 1);
      assert.ok(result.issues.some(issue => issue.code === 'DUPLICATE_SKU'));
    }
  }
});

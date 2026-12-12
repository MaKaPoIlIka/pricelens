const { spawnSync } = require('node:child_process');
const path = require('node:path');
const cwd = path.join(__dirname, '..');
function run(args) {
  const result = spawnSync(process.execPath, args, { cwd, stdio: 'inherit' });
  if (result.error) { console.error(result.error.message); process.exit(1); }
  if (result.status !== 0) process.exit(result.status ?? 1);
}
for (const file of ['dist/core.js', 'dist/app.js']) run(['--check', file]);
run(['--test', 'tests/core.test.cjs', 'tests/app.test.cjs', 'tests/invariants.test.cjs']);

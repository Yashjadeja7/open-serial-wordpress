'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const hasPhp = spawnSync('php', ['-r', 'exit((extension_loaded("mbstring") && PHP_VERSION_ID >= 70400) ? 0 : 1);']).status === 0;

// Ask run.php several questions at once: starting PHP is the slow part.
function php(cases) {
  const r = spawnSync('php', ['-d', 'memory_limit=512M', path.join(__dirname, 'run.php')], { input: JSON.stringify(cases), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`PHP stopped: ${r.stderr || r.stdout}`);
  return JSON.parse(r.stdout);
}

// The standard's own parser and checker judge what the plugin makes. They live in the repository of the
// standard (https://github.com/Yashjadeja7/open-serial): next to this one, or wherever SPEC_REPO says.
const ROOT = path.resolve(__dirname, '..');
const SPEC = (process.env.SPEC_REPO ? [process.env.SPEC_REPO] : ['../open-serial', '../Web novel']).map((d) => path.resolve(ROOT, d)).find((d) => fs.existsSync(path.join(d, 'tools/check-address.js')));
function standard(file) {
  if (!SPEC) throw new Error('These tests need the standard next to this folder: git clone https://github.com/Yashjadeja7/open-serial ../open-serial && (cd ../open-serial && npm ci)');
  return require(path.join(SPEC, file));
}

module.exports = { hasPhp, php, standard };

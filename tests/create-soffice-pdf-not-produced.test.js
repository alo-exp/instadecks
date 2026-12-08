// tests/create-soffice-pdf-not-produced.test.js — Regression for the soffice2pdf()
// "PDF not produced" branch in skills/create/scripts/index.js.
//
// soffice can exit 0 without writing <base>.pdf (LibreOffice 24.2 did this for the
// minimal PPTX used in create-runtime's crt-mode1 test). LibreOffice 26.2 on the
// ubuntu-26.04 runner image instead exits non-zero ("source file could not be loaded"),
// so no test reached the branch any more and the 100% coverage gate failed.
//
// This test puts a stub `soffice` first on PATH that exits 0 and writes nothing, so the
// branch is reached deterministically regardless of the installed LibreOffice version.

'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { runCreate, _test_setSpawn } = require('../skills/create/scripts/index');

const REPO_ROOT = path.join(__dirname, '..');
const SAMPLE_BRIEF_PATH = path.join(REPO_ROOT, 'tests', 'fixtures', 'sample-brief.json');
const SAMPLE_CJS_PATH = path.join(REPO_ROOT, 'tests', 'fixtures', 'sample-render-deck.cjs');

function buildMinimalPptx() {
  const JSZip = require('jszip');
  const zip = new JSZip();
  zip.file('ppt/presentation.xml',
    '<?xml version="1.0"?><p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"></p:presentation>');
  zip.file('ppt/slides/slide1.xml', '<x/>');
  return zip.generateAsync({ type: 'nodebuffer' });
}

test('runCreate: soffice exits 0 but writes no PDF → "PDF not produced" warning, pdfPath null', async (t) => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'crt-nopdf-'));
  const binDir = fs.mkdtempSync(path.join(os.tmpdir(), 'crt-nopdf-bin-'));
  const origPath = process.env.PATH;
  t.after(() => {
    process.env.PATH = origPath;
    _test_setSpawn(null);
    fs.rmSync(out, { recursive: true, force: true });
    fs.rmSync(binDir, { recursive: true, force: true });
  });

  // Stub soffice: succeeds, produces nothing.
  const stub = path.join(binDir, 'soffice');
  fs.writeFileSync(stub, '#!/bin/sh\nexit 0\n');
  fs.chmodSync(stub, 0o755);
  process.env.PATH = `${binDir}${path.delimiter}${origPath}`;

  fs.copyFileSync(SAMPLE_CJS_PATH, path.join(out, 'render-deck.cjs'));
  const deckBytes = await buildMinimalPptx();
  _test_setSpawn(async (cjsPath, opts) => {
    fs.writeFileSync(path.join(opts.cwd, 'deck.pptx'), deckBytes);
  });

  const brief = JSON.parse(fs.readFileSync(SAMPLE_BRIEF_PATH, 'utf8'));
  const r = await runCreate({ brief, outDir: out, mode: 'structured-handoff' });

  assert.equal(r.pdfPath, null);
  assert.ok(r.warnings.includes('soffice failed: soffice: PDF not produced'),
    `expected "PDF not produced" warning; got: ${JSON.stringify(r.warnings)}`);
  assert.equal(fs.existsSync(path.join(out, 'deck.pdf')), false);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v003');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="zh-HK"[^>]*\bdata-region="HK"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msTotalVal"/);
  assert.match(html, /id="msNetRatesVal"/);
  assert.match(html, /id="msGovRentVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Trilingual zh-HK + zh-TW + en dictionary completeness (including update & recovery keys)', () => {
  const hkKeys = Object.keys(messages['zh-HK']).sort();
  const twKeys = Object.keys(messages['zh-TW']).sort();
  const enKeys = Object.keys(messages.en).sort();
  assert.deepStrictEqual(twKeys, hkKeys);
  assert.deepStrictEqual(enKeys, hkKeys);
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages['zh-HK'][field], `Missing zh-HK.${field}`);
    assert.ok(messages['zh-TW'][field], `Missing zh-TW.${field}`);
    assert.ok(messages.en[field], `Missing en.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel']) {
    assert.ok(messages['zh-HK'][k] && messages['zh-TW'][k] && messages.en[k], `missing key ${k}`);
  }
});

test('T1-URGENT statutory regression guards: 2026/27 default 2Q HK$500 concession, 5%/8%/12% cliffs, and Cap. 515 3% Gov Rent', () => {
  assert.equal(BASE_DEFAULTS.concessionScheme, 'budget_2026_27', 'Default scheme MUST be 2026/27 (2Q x HK$500)');

  const def = calc.computeHkGovRates(BASE_DEFAULTS, { evaluationDate: '2026-06-01' });
  assert.equal(def.ok, true);
  assert.equal(def.totalConcessionHkd, 100000, '2026/27 default must apply 2Q x HK$500 = HK$1,000.00 concession');
  assert.equal(def.annualNetRatesHkd, 900000, 'RV HK$200k net rates = HK$9,000.00');
  assert.equal(def.annualGovRentHkd, 600000, 'Cap. 515 3% Gov Rent = HK$6,000.00 (no concession)');
  assert.equal(def.annualTotalPayableHkd, 1500000, 'Total payable = HK$15,000.00');

  const at550k = calc.computeHkGovRates({ ...BASE_DEFAULTS, rateableValueHkd: '550000.00' }, { evaluationDate: '2026-06-01' });
  assert.equal(at550k.marginalRatePct, 5);
  assert.equal(at550k.progressiveSurchargeHkd, 0);

  const above550k = calc.computeHkGovRates({ ...BASE_DEFAULTS, rateableValueHkd: '550000.01' }, { evaluationDate: '2026-06-01' });
  assert.equal(above550k.marginalRatePct, 8);

  const at800k = calc.computeHkGovRates({ ...BASE_DEFAULTS, rateableValueHkd: '800000.00' }, { evaluationDate: '2026-06-01' });
  assert.equal(at800k.marginalRatePct, 8);
  assert.equal(at800k.annualGrossRatesHkd, 4750000);

  const above800k = calc.computeHkGovRates({ ...BASE_DEFAULTS, rateableValueHkd: '800000.01' }, { evaluationDate: '2026-06-01' });
  assert.equal(above800k.marginalRatePct, 12);
});

test('All 34 independent-hand-calculation Oracles match BOTH computeHkGovRates AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computeHkGovRates(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects malformed dates, out-of-window dates, negative/grouped/3-decimal HKD, and invalid enums', () => {
  const engine = createCalculatorEngine(descriptor);

  const badCases = [
    [{ ...BASE_DEFAULTS, rateableValueHkd: '' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, rateableValueHkd: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, rateableValueHkd: '50000000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, rateableValueHkd: '200,000.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, rateableValueHkd: '200000.123' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, propertyType: 'commercial' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, concessionScheme: 'budget_2024_25' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, govRentApplicable: 'exempt' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS }, '2026-02-30'],
    [{ ...BASE_DEFAULTS }, '2026-03-31'],
    [{ ...BASE_DEFAULTS }, '2027-04-01']
  ];

  for (const [inp, dt] of badCases) {
    assert.equal(calc.computeHkGovRates(inp, { evaluationDate: dt }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${dt}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: dt }).actionsAllowed, false, `native engine should reject ${JSON.stringify(inp)} @ ${dt}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('hk-gov-rates', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/hk-gov-rates/');
  assert.equal(shell.getCleanShareUrl('hk-gov-rates', { protocol: 'https:', origin: 'https://example.test', pathname: '/hk-gov-rates/' }), 'https://example.test/hk-gov-rates/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, propertyType: 'invalid' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computeHkGovRates(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});

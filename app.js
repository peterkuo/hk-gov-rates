'use strict';

const el = id => document.getElementById(id);
const storageKey = 'hk-gov-rates.language';
const stateKey = 'hk-gov-rates.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_CONFIG);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_CONFIG);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_CONFIG);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatHKD(amount) {
  return 'HK$' + Math.round(amount).toLocaleString('en-US');
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'hk-gov-rates', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const code = currentLang();
    const t = messages[code];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderCurve(result) {
  const svg = el('curveSvg');
  if (!svg) return;
  const W = 640;
  const H = 220;
  const pad = { top: 28, right: 20, bottom: 26, left: 60 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const curve = buildCurve(state);
  const minX = curve.minRv;
  const maxX = curve.maxRv;
  const maxY = Math.max(120000, ...curve.points.map(p => p.total)) * 1.05;
  const minY = 0;

  const xOf = rv => pad.left + ((Math.min(maxX, Math.max(minX, rv)) - minX) / (maxX - minX)) * plotW;
  const yOf = val => pad.top + (1 - (Math.min(maxY, Math.max(minY, val)) - minY) / (maxY - minY)) * plotH;

  const nodes = [];
  const stepY = maxY > 140000 ? 40000 : 25000;
  for (let v = 0; v <= maxY; v += stepY) {
    const y = yOf(v);
    nodes.push(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: '#e2e0d5', 'stroke-width': 1
    }));
    nodes.push(svgEl('text', {
      x: pad.left - 8, y: y + 4,
      'text-anchor': 'end', fill: '#5b665e', 'font-size': 11
    }, '$' + Math.round(v / 1000) + 'k'));
  }

  for (let rv = 200000; rv <= maxX; rv += 200000) {
    const x = xOf(rv);
    nodes.push(svgEl('text', {
      x, y: H - 8, 'text-anchor': 'middle', fill: '#5b665e', 'font-size': 11
    }, rv >= 1000000 ? '$' + (rv / 1000000).toFixed(1) + 'M' : '$' + (rv / 1000) + 'k'));
  }

  if (state.propertyType === 'domestic') {
    for (const m of [
      { rv: 550000, label: '$550k (8%)', anchor: 'end', dx: -4 },
      { rv: 800000, label: '$800k (12%)', anchor: 'start', dx: 4 }
    ]) {
      const x = xOf(m.rv);
      nodes.push(svgEl('line', {
        x1: x, y1: pad.top, x2: x, y2: H - pad.bottom,
        stroke: '#c6c3b6', 'stroke-width': 1.2, 'stroke-dasharray': '3 3'
      }));
      nodes.push(svgEl('text', {
        x: x + m.dx, y: 15, 'text-anchor': m.anchor,
        fill: '#5b665e', 'font-size': 10.5, 'font-weight': 600
      }, m.label));
    }

    const flatPts = curve.points.map(p => `${xOf(p.rv).toFixed(1)},${yOf(p.flat5Total).toFixed(1)}`).join(' ');
    nodes.push(svgEl('polyline', {
      fill: 'none', stroke: '#b7b4a6', 'stroke-width': 1.6,
      'stroke-dasharray': '4 4', points: flatPts
    }));
  }

  const pts = curve.points.map(p => `${xOf(p.rv).toFixed(1)},${yOf(p.total).toFixed(1)}`).join(' ');
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#2f5746', 'stroke-width': 2.6,
    'stroke-linejoin': 'round', points: pts
  }));

  if (result.rv >= minX && result.rv <= maxX) {
    const cx = xOf(result.rv);
    const cy = yOf(result.annualTotal);
    nodes.push(svgEl('line', {
      x1: cx, y1: pad.top, x2: cx, y2: H - pad.bottom,
      stroke: '#252f28', 'stroke-width': 1, 'stroke-opacity': 0.35
    }));
    nodes.push(svgEl('circle', {
      cx, cy, r: 6,
      fill: result.tierKey === 'tier3' ? '#a63429' : result.tierKey === 'tier2' ? '#9a5b13' : '#2f5746',
      stroke: '#fffef9', 'stroke-width': 2.2
    }));
  }

  svg.replaceChildren(...nodes);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const result = evaluateRatesAndRent(state);
  state = result.config;

  const pillMap = {
    tier1: t.tier1Pill,
    tier2: t.tier2Pill,
    tier3: t.tier3Pill,
    nondomestic: t.nondomesticPill
  };
  const pill = el('tierPill');
  pill.dataset.tier = result.tierKey;
  pill.textContent = pillMap[result.tierKey];

  el('annualTotalValue').textContent = formatHKD(result.annualTotal);
  el('monthlySub').textContent = t.perMonth
    .replace('{amt}', formatHKD(result.monthlyEquivalent))
    .replace('{pct}', result.effectivePct.toFixed(2));

  const q1 = result.quarters[0];
  const q4 = result.quarters[3];
  if (Math.round(q1.totalPayable) === Math.round(q4.totalPayable)) {
    el('footLeft').textContent = t.qAllEqual;
    el('footRight').textContent = formatHKD(q1.totalPayable);
  } else {
    el('footLeft').textContent = `${t.q1Label}: ${formatHKD(q1.totalPayable)}`;
    el('footRight').textContent = `${t.qNormalLabel}: ${formatHKD(q4.totalPayable)}`;
  }

  // Controls sync
  const rvInput = el('rv');
  if (document.activeElement !== rvInput) rvInput.value = String(state.rateableValue);
  el('rvRange').value = String(Math.min(1200000, Math.max(50000, state.rateableValue)));

  const capInput = el('customCap');
  if (document.activeElement !== capInput) capInput.value = String(state.concessionCap);

  for (const btn of document.querySelectorAll('[data-rv]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.rv) === state.rateableValue));
  }
  for (const btn of document.querySelectorAll('[data-prop]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.prop === state.propertyType));
  }
  for (const btn of document.querySelectorAll('[data-rent]')) {
    btn.setAttribute('aria-pressed', String((btn.dataset.rent === 'on') === state.govRent));
  }
  for (const btn of document.querySelectorAll('[data-preset]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.preset === state.concessionPreset));
  }
  for (const btn of document.querySelectorAll('[data-cq]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.cq) === state.concessionQuarters));
  }

  const customNote = el('customPresetNote');
  if (state.concessionPreset === 'custom') {
    customNote.hidden = false;
    customNote.textContent = t.presetCustomNote
      .replace('{cap}', formatHKD(state.concessionCap))
      .replace('{q}', String(state.concessionQuarters));
  } else {
    customNote.hidden = true;
    customNote.textContent = '';
  }

  // Breakdown summary
  el('bdNetRates').textContent = formatHKD(result.annualNetRates);
  el('bdGovRent').textContent = formatHKD(result.annualGovRent);
  el('bdConcession').textContent = result.annualConcession > 0 ? '−' + formatHKD(result.annualConcession) : formatHKD(0);
  el('bdSurcharge').textContent = result.progressiveSurcharge > 0 ? '+' + formatHKD(result.progressiveSurcharge) : formatHKD(0);

  // Tier list
  const tierList = el('tierList');
  const rows = state.propertyType === 'domestic'
    ? [
        { desc: t.tier1Desc, val: formatHKD(result.tiers.tier1.rates), active: result.tiers.tier1.rv > 0 },
        { desc: t.tier2Desc, val: formatHKD(result.tiers.tier2.rates), active: result.tiers.tier2.rv > 0 },
        { desc: t.tier3Desc, val: formatHKD(result.tiers.tier3.rates), active: result.tiers.tier3.rv > 0 },
        { desc: t.govRentDesc, val: formatHKD(result.annualGovRent), active: state.govRent }
      ]
    : [
        { desc: t.flatDesc, val: formatHKD(result.tiers.tier1.rates), active: result.rv > 0 },
        { desc: t.govRentDesc, val: formatHKD(result.annualGovRent), active: state.govRent }
      ];
  const liNodes = rows.map(r => {
    const li = document.createElement('li');
    if (!r.active) li.className = 'is-dim';
    const left = document.createElement('span');
    left.textContent = r.desc;
    const right = document.createElement('strong');
    right.className = 'num';
    right.dir = 'ltr';
    right.textContent = r.val;
    li.append(left, right);
    return li;
  });
  tierList.replaceChildren(...liNodes);

  // Quarterly bills grid
  const qTags = [t.q1Tag, t.q2Tag, t.q3Tag, t.q4Tag];
  const qNodes = result.quarters.map((q, idx) => {
    const cell = document.createElement('div');
    cell.className = 'q-cell';
    const head = document.createElement('span');
    head.textContent = qTags[idx];
    const amt = document.createElement('strong');
    amt.className = 'num';
    amt.dir = 'ltr';
    amt.textContent = formatHKD(q.totalPayable);
    cell.append(head, amt);
    if (q.concession > 0) {
      const sub = document.createElement('small');
      sub.className = 'num';
      sub.dir = 'ltr';
      sub.textContent = '−' + formatHKD(q.concession);
      cell.append(sub);
    }
    return cell;
  });
  el('quarterGrid').replaceChildren(...qNodes);

  renderCurve(result);
}

function updateState(patch) {
  state = normalizeConfig({ ...state, ...patch });
  saveState();
  render();
}

el('rvDown').onclick = () => updateState({ rateableValue: Math.max(0, state.rateableValue - 10000) });
el('rvUp').onclick = () => updateState({ rateableValue: state.rateableValue + 10000 });
el('rv').oninput = () => {
  const v = Number(el('rv').value);
  if (Number.isFinite(v) && v >= 0) updateState({ rateableValue: v });
};
el('rv').onblur = () => { el('rv').value = String(state.rateableValue); };
el('rvRange').oninput = () => updateState({ rateableValue: Number(el('rvRange').value) });

for (const btn of document.querySelectorAll('[data-rv]')) {
  btn.onclick = () => updateState({ rateableValue: Number(btn.dataset.rv) });
}
for (const btn of document.querySelectorAll('[data-prop]')) {
  btn.onclick = () => updateState({ propertyType: btn.dataset.prop });
}
for (const btn of document.querySelectorAll('[data-rent]')) {
  btn.onclick = () => updateState({ govRent: btn.dataset.rent === 'on' });
}
for (const btn of document.querySelectorAll('[data-preset]')) {
  btn.onclick = () => {
    const preset = CONCESSION_PRESETS[btn.dataset.preset];
    if (!preset) return;
    updateState({
      concessionPreset: btn.dataset.preset,
      concessionCap: preset.cap,
      concessionQuarters: preset.quarters
    });
  };
}

el('capDown').onclick = () => updateState({
  concessionPreset: 'custom',
  concessionCap: Math.max(0, state.concessionCap - 250)
});
el('capUp').onclick = () => updateState({
  concessionPreset: 'custom',
  concessionCap: state.concessionCap + 250
});
el('customCap').oninput = () => {
  const v = Number(el('customCap').value);
  if (Number.isFinite(v) && v >= 0) {
    updateState({ concessionPreset: 'custom', concessionCap: v });
  }
};
el('customCap').onblur = () => { el('customCap').value = String(state.concessionCap); };

for (const btn of document.querySelectorAll('[data-cq]')) {
  btn.onclick = () => updateState({
    concessionPreset: 'custom',
    concessionQuarters: Number(btn.dataset.cq)
  });
}

// Scrub on SVG curve
function scrubSvg(clientX) {
  const svg = el('curveSvg');
  if (!svg) return;
  const rect = svg.getBoundingClientRect();
  if (!rect.width) return;
  const svgX = ((clientX - rect.left) / rect.width) * 640;
  const ratio = Math.max(0, Math.min(1, (svgX - 60) / (640 - 60 - 20)));
  const rv = Math.round((CHART_MIN + ratio * (CHART_MAX - CHART_MIN)) / 5000) * 5000;
  updateState({ rateableValue: rv });
}

el('curveSvg').addEventListener('pointerdown', e => {
  scrubSvg(e.clientX);
});

el('copySummary').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const res = evaluateRatesAndRent(state);
  const text = t.summaryTemplate
    .replace('{prop}', state.propertyType === 'domestic' ? t.propDomestic : t.propNondomestic)
    .replace('{rent}', state.govRent ? t.govRentOn : t.govRentOff)
    .replace('{rv}', formatHKD(res.rv))
    .replace('{total}', formatHKD(res.annualTotal))
    .replace('{monthly}', formatHKD(res.monthlyEquivalent))
    .replace('{rates}', formatHKD(res.annualNetRates))
    .replace('{conc}', formatHKD(res.annualConcession))
    .replace('{govRent}', formatHKD(res.annualGovRent))
    .replace('{q1}', formatHKD(res.quarters[0].totalPayable))
    .replace('{q2}', formatHKD(res.quarters[1].totalPayable))
    .replace('{q3}', formatHKD(res.quarters[2].totalPayable))
    .replace('{q4}', formatHKD(res.quarters[3].totalPayable));
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_CONFIG);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

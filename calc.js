'use strict';

// Hong Kong Rating & Valuation Department (RVD) Progressive Domestic Rates
// (effective Q4 2024–25 / Jan 1, 2025 onwards) & Government Rent (Cap. 515, 3%).

const RV_MIN = 0;
const RV_MAX = 50000000;
const CHART_MIN = 100000;
const CHART_MAX = 1200000;

const TIER1_LIMIT = 550000;
const TIER2_LIMIT = 800000;
const TIER1_RATE = 0.05;
const TIER2_RATE = 0.08;
const TIER3_RATE = 0.12;
const NONDOMESTIC_RATE = 0.05;
const GOV_RENT_RATE = 0.03;

const CONCESSION_PRESETS = Object.freeze({
  '2025-26': Object.freeze({ cap: 500, quarters: 1 }),
  '2026-27': Object.freeze({ cap: 500, quarters: 2 }),
  'full-year': Object.freeze({ cap: 500, quarters: 4 }),
  'none': Object.freeze({ cap: 0, quarters: 0 })
});

const DEFAULT_CONFIG = Object.freeze({
  schemaVersion: 1,
  rateableValue: 180000,
  propertyType: 'domestic',
  govRent: true,
  concessionPreset: '2025-26',
  concessionCap: 500,
  concessionQuarters: 1
});

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function detectPreset(cap, quarters) {
  for (const [key, p] of Object.entries(CONCESSION_PRESETS)) {
    if (p.cap === cap && p.quarters === quarters) return key;
  }
  return 'custom';
}

function normalizeConfig(raw = {}) {
  const rateableValue = Math.round(clampNumber(raw.rateableValue, RV_MIN, RV_MAX, DEFAULT_CONFIG.rateableValue));
  const propertyType = raw.propertyType === 'nondomestic' ? 'nondomestic' : 'domestic';
  const govRent = raw.govRent === false ? false : true;

  let concessionCap = Math.round(clampNumber(raw.concessionCap, 0, 50000, DEFAULT_CONFIG.concessionCap));
  let concessionQuarters = Math.round(clampNumber(raw.concessionQuarters, 0, 4, DEFAULT_CONFIG.concessionQuarters));
  let concessionPreset = typeof raw.concessionPreset === 'string' ? raw.concessionPreset : '';

  if (Object.hasOwn(CONCESSION_PRESETS, concessionPreset) &&
      (raw.concessionCap === undefined || raw.concessionQuarters === undefined)) {
    concessionCap = CONCESSION_PRESETS[concessionPreset].cap;
    concessionQuarters = CONCESSION_PRESETS[concessionPreset].quarters;
  } else {
    concessionPreset = detectPreset(concessionCap, concessionQuarters);
  }

  return {
    schemaVersion: 1,
    rateableValue,
    propertyType,
    govRent,
    concessionPreset,
    concessionCap,
    concessionQuarters
  };
}

function evaluateRatesAndRent(rawConfig = {}) {
  const cfg = normalizeConfig(rawConfig);
  const rv = cfg.rateableValue;
  const isDomestic = cfg.propertyType === 'domestic';

  let tier1Rv = 0;
  let tier2Rv = 0;
  let tier3Rv = 0;
  let tier1Rates = 0;
  let tier2Rates = 0;
  let tier3Rates = 0;
  let marginalRate = NONDOMESTIC_RATE;

  if (isDomestic) {
    tier1Rv = Math.min(rv, TIER1_LIMIT);
    tier2Rv = Math.min(Math.max(0, rv - TIER1_LIMIT), TIER2_LIMIT - TIER1_LIMIT);
    tier3Rv = Math.max(0, rv - TIER2_LIMIT);
    tier1Rates = tier1Rv * TIER1_RATE;
    tier2Rates = tier2Rv * TIER2_RATE;
    tier3Rates = tier3Rv * TIER3_RATE;
    marginalRate = rv > TIER2_LIMIT ? TIER3_RATE : rv > TIER1_LIMIT ? TIER2_RATE : TIER1_RATE;
  } else {
    tier1Rv = rv;
    tier1Rates = rv * NONDOMESTIC_RATE;
    marginalRate = NONDOMESTIC_RATE;
  }

  const annualGrossRates = tier1Rates + tier2Rates + tier3Rates;
  const baseQuarterlyRates = annualGrossRates / 4;

  const annualGovRent = cfg.govRent ? rv * GOV_RENT_RATE : 0;
  const quarterlyGovRent = annualGovRent / 4;

  const quarters = [];
  let annualConcession = 0;
  for (let q = 1; q <= 4; q++) {
    const concession = q <= cfg.concessionQuarters
      ? Math.min(baseQuarterlyRates, cfg.concessionCap)
      : 0;
    const ratesPayable = baseQuarterlyRates - concession;
    const govRentPayable = quarterlyGovRent;
    const totalPayable = ratesPayable + govRentPayable;
    annualConcession += concession;
    quarters.push({
      quarter: q,
      grossRates: baseQuarterlyRates,
      concession,
      ratesPayable,
      govRentPayable,
      totalPayable
    });
  }

  const annualNetRates = annualGrossRates - annualConcession;
  const annualTotal = annualNetRates + annualGovRent;
  const monthlyEquivalent = annualTotal / 12;
  const effectivePct = rv > 0 ? (annualTotal / rv) * 100 : 0;
  const effectiveRatesPct = rv > 0 ? (annualNetRates / rv) * 100 : 0;

  // Progressive surcharge relative to legacy flat 5% domestic Rates
  const flat5Gross = rv * NONDOMESTIC_RATE;
  const flat5Quarterly = flat5Gross / 4;
  const flat5Concession = Math.min(flat5Quarterly, cfg.concessionCap) * cfg.concessionQuarters;
  const flat5AnnualTotal = (flat5Gross - flat5Concession) + annualGovRent;
  const progressiveSurcharge = isDomestic ? Math.max(0, annualTotal - flat5AnnualTotal) : 0;
  const flat5ReferenceTotal = flat5AnnualTotal;

  const tierKey = !isDomestic ? 'nondomestic'
    : rv > TIER2_LIMIT ? 'tier3'
    : rv > TIER1_LIMIT ? 'tier2'
    : 'tier1';

  return {
    config: cfg,
    rv,
    tierKey,
    marginalRate,
    tiers: {
      tier1: { rv: tier1Rv, rate: TIER1_RATE, rates: tier1Rates },
      tier2: { rv: tier2Rv, rate: TIER2_RATE, rates: tier2Rates },
      tier3: { rv: tier3Rv, rate: TIER3_RATE, rates: tier3Rates }
    },
    annualGrossRates,
    annualConcession,
    annualNetRates,
    annualGovRent,
    annualTotal,
    monthlyEquivalent,
    effectivePct,
    effectiveRatesPct,
    progressiveSurcharge,
    flat5ReferenceTotal,
    quarters
  };
}

function buildCurve(rawConfig = {}) {
  const cfg = normalizeConfig(rawConfig);
  const points = [];
  for (let rv = CHART_MIN; rv <= CHART_MAX; rv += 25000) {
    const res = evaluateRatesAndRent({ ...cfg, rateableValue: rv });
    points.push({
      rv,
      total: res.annualTotal,
      flat5Total: res.flat5ReferenceTotal,
      netRates: res.annualNetRates,
      govRent: res.annualGovRent
    });
  }
  return { minRv: CHART_MIN, maxRv: CHART_MAX, points };
}

if (typeof module !== 'undefined') {
  module.exports = {
    RV_MIN,
    RV_MAX,
    CHART_MIN,
    CHART_MAX,
    TIER1_LIMIT,
    TIER2_LIMIT,
    TIER1_RATE,
    TIER2_RATE,
    TIER3_RATE,
    NONDOMESTIC_RATE,
    GOV_RENT_RATE,
    CONCESSION_PRESETS,
    DEFAULT_CONFIG,
    normalizeConfig,
    evaluateRatesAndRent,
    buildCurve
  };
}

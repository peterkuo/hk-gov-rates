# LAW-SPEC: Hong Kong Government Rates & Progressive Rating System (`hk-gov-rates`)

## 1. Metadata & Effective Window
- **App Slug**: `hk-gov-rates`
- **Jurisdiction**: Hong Kong SAR (HK)
- **Statute / Scheme**: Rating Ordinance (Cap. 116) — Progressive Rating System for Domestic Tenements (5% / 8% / 12%) & 2026/27 Budget Rates Concession (Q1 & Q2 capped at HK$500/quarter)
- **Active Law Window**: `2026-04-01` to `2027-03-31`
- **Review Due (`reviewDue`)**: `2027-04-01`
- **Currency & Rounding**: HKD (HK$); quarterly and annual amounts rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Rating and Valuation Department (RVD Hong Kong) | Progressive Rating System for Domestic Tenements (5% ≤HK$550k, 8% next HK$250k, 12% >HK$800k) | https://www.rvd.gov.hk/en/our_services/rates.html |
| S2 | Rating and Valuation Department (RVD Hong Kong) | 2026-27 Rates Concession (Q1 & Q2 up to HK$500 per quarter per rateable tenement) | https://www.rvd.gov.hk/en/public/rates_concession.html |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `rateableValueHkd` | number | `>= 0` | `200000` | RVD assessed annual Rateable Value (RV) in HKD. |
| `isDomestic` | boolean | `true` \| `false` | `true` | `true` = private domestic tenement (progressive 5%/8%/12%); `false` = non-domestic tenement (flat 5%). |
| `apply2026Concession` | boolean | `true` \| `false` | `true` | Applies 2026/27 Q1 & Q2 rates concession (max HK$500/quarter × 2 quarters = max HK$1,000/yr). |

### 3.2 Core Statutory Constants (2026/27)
1. **Progressive Domestic Rates** (S1):
   - First `HK$550,000` of RV: **`5%`**.
   - Next `HK$250,000` (`HK$550,001–HK$800,000`): **`8%`**.
   - Remainder above `HK$800,000`: **`12%`**.
   - Non-domestic tenements: flat **`5%`**.
2. **2026/27 Rates Concession** (S2):
   - Applies to **Q1 (Apr–Jun 2026) and Q2 (Jul–Sep 2026)** only, capped at **`HK$500` per quarter** (`min(quarterlyGross, 500) * 2`). No concession in Q3/Q4.
   - *(Note: Government Rent, where applicable under Cap. 515, is separately 3% of RV with no rates concession.)*

### 3.3 Exact Calculation Algorithm
```text
if not isDomestic:
  annualGross = round2(rateableValueHkd * 0.05)
else:
  b1 = min(rateableValueHkd, 550000)
  b2 = max(0, min(rateableValueHkd, 800000) - 550000)
  b3 = max(0, rateableValueHkd - 800000)
  annualGross = round2(b1 * 0.05 + b2 * 0.08 + b3 * 0.12)
quarterlyGross = round2(annualGross / 4)
totalConcession = apply2026Concession ? round2(min(quarterlyGross, 500) * 2) : 0
annualNet = round2(annualGross - totalConcession)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Standard domestic RV HK$200,000 -> gross HK$10,000, conc HK$1,000, net HK$9,000)**: `rateableValueHkd=200000, isDomestic=true, apply2026Concession=true, annualGross=10000, quarterlyGross=2500, totalConcession=1000, annualNet=9000` (S1).
2. **Case 2 (Low RV HK$30,000 — qtr HK$375 < HK$500 cap -> conc HK$750, net HK$750)**: `rateableValueHkd=30000, isDomestic=true, apply2026Concession=true, annualGross=1500, quarterlyGross=375, totalConcession=750, annualNet=750` (S2).
3. **Case 3 (Exact 5% ceiling RV HK$550,000 -> gross HK$27,500, net HK$26,500)**: `rateableValueHkd=550000, isDomestic=true, apply2026Concession=true, annualGross=27500, quarterlyGross=6875, totalConcession=1000, annualNet=26500` (S1).
4. **Case 4 (Progressive 8% band RV HK$700,000 -> gross HK$39,500, net HK$38,500)**: `rateableValueHkd=700000, isDomestic=true, apply2026Concession=true, annualGross=39500, quarterlyGross=9875, totalConcession=1000, annualNet=38500` (S1).
5. **Case 5 (Luxury 12% band RV HK$1,000,000 -> gross HK$71,500, net HK$70,500)**: `rateableValueHkd=1000000, isDomestic=true, apply2026Concession=true, annualGross=71500, quarterlyGross=17875, totalConcession=1000, annualNet=70500` (S1).

## 5. Uncertainties & Open Questions
- **Runtime Audit Finding (`OUTDATED_YEAR`)**: Progressive domestic rates (5%/8%/12%) and `CONCESSION_PRESETS['2026-27']` (`cap: 500, quarters: 2`) in `calc.js:11-21` match 2026/27 law, but `DEFAULT_CONFIG` (`calc.js:31-33`) and `normalizeConfig` (`calc.js:55-56`) default to `'2025-26'` (`concessionQuarters: 1`, max HK$500/yr instead of HK$1,000/yr).

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified 2026/27 HK RVD progressive domestic rates (5%/8%/12%) and Q1–Q2 HK$500/qtr concession across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | r0-auditor-p2t1b1 | `implementation-bug` | Read-only audit vs `calc.js`: progressive bands & 2026-27 preset match, but `DEFAULT_CONFIG` defaults to 2025-26 (1 quarter concession HK$500 instead of 2 quarters HK$1,000; `OUTDATED_YEAR`). | S1, S2 |

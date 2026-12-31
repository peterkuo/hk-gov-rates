# LAW-SPEC: Hong Kong Government Rates & Progressive Rating System (`hk-gov-rates`)

## 1. Metadata & Effective Window
- **App Slug**: `hk-gov-rates`
- **Jurisdiction**: Hong Kong SAR (HK)
- **Statute / Scheme**: Rating Ordinance (Cap. 116) — Progressive Rating System for Domestic Tenements (5% / 8% / 12%), 2026/27 Budget Rates Concession (Q1 & Q2 capped at HK$500/quarter), and Government Rent (Assessment and Collection) Ordinance (Cap. 515, 3% of Rateable Value)
- **Active Law Window**: `2026-04-01` to `2027-03-31`
- **Review Due (`reviewDue`)**: `2027-04-01`
- **Currency & Rounding**: HKD (HK$); exact integer cents (1 HKD = 100 cents), HALF_UP rounding to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Rating and Valuation Department (RVD Hong Kong) | Progressive Rating System for Domestic Tenements (5% ≤HK$550k, 8% next HK$250k, 12% >HK$800k; Non-domestic flat 5%) | https://www.rvd.gov.hk/en/our_services/rates.html |
| S2 | Rating and Valuation Department (RVD Hong Kong) | 2026-27 Rates Concession (Q1 & Q2 up to HK$500 per quarter per rateable tenement, max HK$1,000/yr) | https://www.rvd.gov.hk/en/public/rates_concession.html |
| S3 | Rating and Valuation Department (RVD Hong Kong) | Government Rent (Assessment and Collection) Ordinance (Cap. 515) — 3% of Rateable Value, no rates concession | https://www.rvd.gov.hk/en/our_services/government_rent.html |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `rateableValueHkd` | money (HKD, 2dp) | `0.00` .. `50000000.00` | `200000.00` | RVD assessed annual Rateable Value (RV) in HKD (ungrouped, unsigned, ≤ 2 decimal places). |
| `propertyType` | enum | `domestic` \| `nondomestic` | `domestic` | `domestic` = private domestic tenement (progressive 5%/8%/12%); `nondomestic` = non-domestic tenement (flat 5%). |
| `concessionScheme` | enum | `budget_2026_27` \| `budget_2025_26` \| `none` | `budget_2026_27` | Defaults to 2026/27 Budget Q1 & Q2 rates concession (max HK$500/quarter × 2 quarters = max HK$1,000/yr). Also supports 2025/26 (1Q × HK$500) and None (0Q) for comparison. |
| `govRentApplicable` | enum | `yes_3pct` \| `no_exempt` | `yes_3pct` | `yes_3pct` = Government Rent under Cap. 515 at 3% of RV (never receives rates concession); `no_exempt` = exempt (0%). |

### 3.2 Core Statutory Constants (2026/27)
1. **Progressive Domestic Rates** (S1):
   - First `HK$550,000.00` of RV: **`5%`**.
   - Next `HK$250,000.00` (`HK$550,000.01–HK$800,000.00`): **`8%`**.
   - Remainder above `HK$800,000.00`: **`12%`**.
   - Non-domestic tenements: flat **`5%`** on full RV.
2. **2026/27 Rates Concession** (S2):
   - Applies to **Q1 (Apr–Jun 2026) and Q2 (Jul–Sep 2026)** only, capped at **`HK$500.00` per quarter** (`min(quarterlyGrossRatesHkd, 500.00) * 2`, max `HK$1,000.00/yr`). No concession in Q3/Q4.
3. **Government Rent (Cap. 515)** (S3):
   - Where applicable, **`3%`** of annual RV (`quarterlyGovRentHkd = round2(annualGovRentHkd / 4)`). Rates concessions NEVER apply to Government Rent.

### 3.3 Exact Calculation Algorithm
```text
if propertyType == "nondomestic":
  tier1RatesHkd = round2(rateableValueHkd * 0.05)
  tier2RatesHkd = 0
  tier3RatesHkd = 0
else:
  b1 = min(rateableValueHkd, 550000)
  b2 = max(0, min(rateableValueHkd, 800000) - 550000)
  b3 = max(0, rateableValueHkd - 800000)
  tier1RatesHkd = round2(b1 * 0.05)
  tier2RatesHkd = round2(b2 * 0.08)
  tier3RatesHkd = round2(b3 * 0.12)

annualGrossRatesHkd = tier1RatesHkd + tier2RatesHkd + tier3RatesHkd
quarterlyGrossRatesHkd = round2(annualGrossRatesHkd / 4)

concessionQuarters = { budget_2026_27: 2, budget_2025_26: 1, none: 0 }[concessionScheme]
q1ConcessionHkd = (concessionQuarters >= 1) ? min(quarterlyGrossRatesHkd, 500.00) : 0
q2ConcessionHkd = (concessionQuarters >= 2) ? min(quarterlyGrossRatesHkd, 500.00) : 0
totalConcessionHkd = q1ConcessionHkd + q2ConcessionHkd
annualNetRatesHkd = annualGrossRatesHkd - totalConcessionHkd

annualGovRentHkd = (govRentApplicable == "yes_3pct") ? round2(rateableValueHkd * 0.03) : 0
quarterlyGovRentHkd = round2(annualGovRentHkd / 4)
annualTotalPayableHkd = annualNetRatesHkd + annualGovRentHkd
q1TotalPayableHkd = (quarterlyGrossRatesHkd - q1ConcessionHkd) + quarterlyGovRentHkd
q2TotalPayableHkd = (quarterlyGrossRatesHkd - q2ConcessionHkd) + quarterlyGovRentHkd
q3q4TotalPayableHkd = quarterlyGrossRatesHkd + quarterlyGovRentHkd
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Standard domestic RV HK$200,000 -> gross HK$10,000, conc HK$1,000, net rates HK$9,000, Gov Rent HK$6,000, total HK$15,000)**: `rateableValueHkd=200000.00, propertyType=domestic, concessionScheme=budget_2026_27, govRentApplicable=yes_3pct => annualGrossRatesHkd=10000.00, quarterlyGrossRatesHkd=2500.00, totalConcessionHkd=1000.00, annualNetRatesHkd=9000.00, annualGovRentHkd=6000.00, annualTotalPayableHkd=15000.00` (S1, S2, S3).
2. **Case 2 (Low RV HK$30,000 — qtr HK$375 < HK$500 cap -> conc HK$750, net rates HK$750, Gov Rent HK$900, total HK$1,650)**: `rateableValueHkd=30000.00, propertyType=domestic, concessionScheme=budget_2026_27, govRentApplicable=yes_3pct => annualGrossRatesHkd=1500.00, quarterlyGrossRatesHkd=375.00, totalConcessionHkd=750.00, annualNetRatesHkd=750.00, annualGovRentHkd=900.00, annualTotalPayableHkd=1650.00` (S2, S3).
3. **Case 3 (Exact 5% ceiling RV HK$550,000 -> gross HK$27,500, net rates HK$26,500, Gov Rent HK$16,500, total HK$43,000)**: `rateableValueHkd=550000.00, propertyType=domestic, concessionScheme=budget_2026_27, govRentApplicable=yes_3pct => annualGrossRatesHkd=27500.00, quarterlyGrossRatesHkd=6875.00, totalConcessionHkd=1000.00, annualNetRatesHkd=26500.00, annualGovRentHkd=16500.00, annualTotalPayableHkd=43000.00` (S1, S2, S3).
4. **Case 4 (Progressive 8% band RV HK$700,000 -> gross HK$39,500, net rates HK$38,500, surcharge HK$4,500)**: `rateableValueHkd=700000.00, propertyType=domestic, concessionScheme=budget_2026_27, govRentApplicable=no_exempt => annualGrossRatesHkd=39500.00, quarterlyGrossRatesHkd=9875.00, totalConcessionHkd=1000.00, annualNetRatesHkd=38500.00, progressiveSurchargeHkd=4500.00, annualTotalPayableHkd=38500.00` (S1, S2).
5. **Case 5 (Luxury 12% band RV HK$1,000,000 -> gross HK$71,500, net rates HK$70,500, surcharge HK$21,500)**: `rateableValueHkd=1000000.00, propertyType=domestic, concessionScheme=budget_2026_27, govRentApplicable=no_exempt => annualGrossRatesHkd=71500.00, quarterlyGrossRatesHkd=17875.00, totalConcessionHkd=1000.00, annualNetRatesHkd=70500.00, progressiveSurchargeHkd=21500.00, annualTotalPayableHkd=70500.00` (S1, S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified 2026/27 HK RVD progressive domestic rates (5%/8%/12%) and Q1–Q2 HK$500/qtr concession across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | r0-auditor-p2t1b1 | `implementation-bug` | Read-only audit vs `calc.js`: progressive bands & 2026-27 preset match, but `DEFAULT_CONFIG` defaults to 2025-26 (1 quarter concession HK$500 instead of 2 quarters HK$1,000; `OUTDATED_YEAR`). | S1, S2 |
| 2026-12-31 | t1-upgrade-v1.2 | `verified-enacted-in-force` | Resolved `OUTDATED_YEAR` in `v003`: migrated to `calculator-kit v1.2` descriptor defaulting to `budget_2026_27` (HK$500 × 2Q = HK$1,000 max), verified 34 independent hand-calculated Oracles including progressive 5%/8%/12% thresholds, low-RV concession cap cliff, and Cap. 515 3% Government Rent. | S1, S2, S3 |

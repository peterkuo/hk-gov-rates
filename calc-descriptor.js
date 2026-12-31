'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "hk-gov-rates",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "HK",
    "jurisdiction": "Hong Kong SAR — Rating and Valuation Department (RVD)",
    "taxYear": 2026,
    "effectiveFrom": "2026-04-01",
    "effectiveTo": "2027-03-31",
    "reviewDue": "2027-04-01",
    "authority": "Rating and Valuation Department (RVD Hong Kong)",
    "officialUrl": "https://www.rvd.gov.hk/en/our_services/rates.html",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Hong_Kong",
    "sources": [
      "Rating Ordinance (Cap. 116) — Progressive Rating System for Domestic Tenements: 5% on first HK$550,000, 8% on next HK$250,000 (HK$550,001–HK$800,000), 12% on remainder above HK$800,000; Non-domestic flat 5%.",
      "RVD 2026-27 Budget Rates Concession — Q1 (Apr–Jun 2026) and Q2 (Jul–Sep 2026) capped at HK$500 per quarter per rateable tenement (max HK$1,000/yr).",
      "Government Rent (Assessment and Collection) Ordinance (Cap. 515) — 3% of annual Rateable Value; rates concessions do not apply to Government Rent."
    ],
    "exclusions": [
      "Does not cover properties with special statutory exemptions, partial-quarter occupation apportionments, or historical pre-2025 flat domestic rates assessments.",
      "Does not replace official RVD demand notes, valuation objections, or professional tax/legal advice."
    ],
    "assumptions": [
      "All HKD amounts are computed in exact integer cents (1 HKD = 100 cents) with HALF_UP rounding to 2 decimal places.",
      "Default concession scheme applies the enacted 2026/27 Budget concession (Q1 & Q2 capped at HK$500/quarter, max HK$1,000/year)."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "hk-gov-rates-2026-27",
      "from": "2026-04-01",
      "toExclusive": "2027-04-01",
      "paramsRef": "hk2026"
    }
  ],
  "format": {
    "currency": "HKD",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "rateableValueHkd",
      "type": "money",
      "min": "0",
      "max": "5000000000",
      "default": "200000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "propertyType",
      "type": "enum",
      "options": [
        "domestic",
        "nondomestic"
      ],
      "default": "domestic",
      "privacy": "private",
      "required": true
    },
    {
      "id": "concessionScheme",
      "type": "enum",
      "options": [
        "budget_2026_27",
        "budget_2025_26",
        "none"
      ],
      "default": "budget_2026_27",
      "privacy": "private",
      "required": true
    },
    {
      "id": "govRentApplicable",
      "type": "enum",
      "options": [
        "yes_3pct",
        "no_exempt"
      ],
      "default": "yes_3pct",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "hk2026": {
      "zero": "0",
      "one": "1",
      "two": "2",
      "three": "3",
      "four": "4",
      "five": "5",
      "eight": "8",
      "twelve": "12",
      "hundred": "100",
      "tenThousand": "10000",
      "tier1LimitCents": "55000000",
      "tier2LimitCents": "80000000",
      "concessionCapCents": "50000",
      "validPropertyTypeTable": {
        "domestic": "1",
        "nondomestic": "1"
      },
      "isDomesticTable": {
        "domestic": "1",
        "nondomestic": "0"
      },
      "validConcessionTable": {
        "budget_2026_27": "1",
        "budget_2025_26": "1",
        "none": "1"
      },
      "concessionQuartersTable": {
        "budget_2026_27": "2",
        "budget_2025_26": "1",
        "none": "0"
      },
      "validGovRentTable": {
        "yes_3pct": "1",
        "no_exempt": "1"
      },
      "hasGovRentTable": {
        "yes_3pct": "1",
        "no_exempt": "0"
      }
    }
  },
  "nodes": [
    {
      "id": "guardRv",
      "op": "round.clamp",
      "args": [
        "$in.rateableValueHkd"
      ],
      "hardMin": "0",
      "hardMax": "5000000000",
      "errorField": "rateableValueHkd"
    },
    {
      "id": "propValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validPropertyTypeTable",
        "$in.propertyType"
      ]
    },
    {
      "id": "guardPropertyType",
      "op": "round.clamp",
      "args": [
        "$n.propValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "propertyType"
    },
    {
      "id": "concValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validConcessionTable",
        "$in.concessionScheme"
      ]
    },
    {
      "id": "guardConcessionScheme",
      "op": "round.clamp",
      "args": [
        "$n.concValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "concessionScheme"
    },
    {
      "id": "govRentValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validGovRentTable",
        "$in.govRentApplicable"
      ]
    },
    {
      "id": "guardGovRent",
      "op": "round.clamp",
      "args": [
        "$n.govRentValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "govRentApplicable"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "isDomesticNum",
      "op": "lookup.exact",
      "args": [
        "$p.isDomesticTable",
        "$in.propertyType"
      ],
      "requires": [
        "$n.guardPropertyType"
      ]
    },
    {
      "id": "isDomestic",
      "op": "logic.eq",
      "args": [
        "$n.isDomesticNum",
        "$p.one"
      ]
    },
    {
      "id": "concessionQuarters",
      "op": "lookup.exact",
      "args": [
        "$p.concessionQuartersTable",
        "$in.concessionScheme"
      ],
      "requires": [
        "$n.guardConcessionScheme"
      ]
    },
    {
      "id": "hasGovRentNum",
      "op": "lookup.exact",
      "args": [
        "$p.hasGovRentTable",
        "$in.govRentApplicable"
      ],
      "requires": [
        "$n.guardGovRent"
      ]
    },
    {
      "id": "hasGovRent",
      "op": "logic.eq",
      "args": [
        "$n.hasGovRentNum",
        "$p.one"
      ]
    },
    {
      "id": "domB1",
      "op": "math.min",
      "args": [
        "$in.rateableValueHkd",
        "$p.tier1LimitCents"
      ],
      "requires": [
        "$n.guardRv"
      ]
    },
    {
      "id": "domCap800k",
      "op": "math.min",
      "args": [
        "$in.rateableValueHkd",
        "$p.tier2LimitCents"
      ],
      "requires": [
        "$n.guardRv"
      ]
    },
    {
      "id": "domB2Diff",
      "op": "math.sub",
      "args": [
        "$n.domCap800k",
        "$p.tier1LimitCents"
      ]
    },
    {
      "id": "domB2",
      "op": "math.max",
      "args": [
        "$n.domB2Diff",
        "$p.zero"
      ]
    },
    {
      "id": "domB3Diff",
      "op": "math.sub",
      "args": [
        "$in.rateableValueHkd",
        "$p.tier2LimitCents"
      ],
      "requires": [
        "$n.guardRv"
      ]
    },
    {
      "id": "domB3",
      "op": "math.max",
      "args": [
        "$n.domB3Diff",
        "$p.zero"
      ]
    },
    {
      "id": "domTier1Rates",
      "op": "math.mulDivRound",
      "args": [
        "$n.domB1",
        "$p.five",
        "$p.hundred"
      ]
    },
    {
      "id": "domTier2Rates",
      "op": "math.mulDivRound",
      "args": [
        "$n.domB2",
        "$p.eight",
        "$p.hundred"
      ]
    },
    {
      "id": "domTier3Rates",
      "op": "math.mulDivRound",
      "args": [
        "$n.domB3",
        "$p.twelve",
        "$p.hundred"
      ]
    },
    {
      "id": "flat5Rates",
      "op": "math.mulDivRound",
      "args": [
        "$in.rateableValueHkd",
        "$p.five",
        "$p.hundred"
      ],
      "requires": [
        "$n.guardRv"
      ]
    },
    {
      "id": "tier1RatesHkd",
      "op": "logic.if",
      "args": [
        "$n.isDomestic",
        "$n.domTier1Rates",
        "$n.flat5Rates"
      ]
    },
    {
      "id": "tier2RatesHkd",
      "op": "logic.if",
      "args": [
        "$n.isDomestic",
        "$n.domTier2Rates",
        "$n.zeroVal"
      ]
    },
    {
      "id": "tier3RatesHkd",
      "op": "logic.if",
      "args": [
        "$n.isDomestic",
        "$n.domTier3Rates",
        "$n.zeroVal"
      ]
    },
    {
      "id": "tier12Sum",
      "op": "math.add",
      "args": [
        "$n.tier1RatesHkd",
        "$n.tier2RatesHkd"
      ]
    },
    {
      "id": "annualGrossRatesHkd",
      "op": "math.add",
      "args": [
        "$n.tier12Sum",
        "$n.tier3RatesHkd"
      ]
    },
    {
      "id": "quarterlyGrossRatesHkd",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualGrossRatesHkd",
        "$p.one",
        "$p.four"
      ]
    },
    {
      "id": "cappedQuarterConc",
      "op": "math.min",
      "args": [
        "$n.quarterlyGrossRatesHkd",
        "$p.concessionCapCents"
      ]
    },
    {
      "id": "hasQ1Conc",
      "op": "logic.gte",
      "args": [
        "$n.concessionQuarters",
        "$p.one"
      ]
    },
    {
      "id": "hasQ2Conc",
      "op": "logic.gte",
      "args": [
        "$n.concessionQuarters",
        "$p.two"
      ]
    },
    {
      "id": "q1ConcessionHkd",
      "op": "logic.if",
      "args": [
        "$n.hasQ1Conc",
        "$n.cappedQuarterConc",
        "$n.zeroVal"
      ]
    },
    {
      "id": "q2ConcessionHkd",
      "op": "logic.if",
      "args": [
        "$n.hasQ2Conc",
        "$n.cappedQuarterConc",
        "$n.zeroVal"
      ]
    },
    {
      "id": "totalConcessionHkd",
      "op": "math.add",
      "args": [
        "$n.q1ConcessionHkd",
        "$n.q2ConcessionHkd"
      ]
    },
    {
      "id": "annualNetRatesHkd",
      "op": "math.sub",
      "args": [
        "$n.annualGrossRatesHkd",
        "$n.totalConcessionHkd"
      ]
    },
    {
      "id": "govRent3PctRaw",
      "op": "math.mulDivRound",
      "args": [
        "$in.rateableValueHkd",
        "$p.three",
        "$p.hundred"
      ],
      "requires": [
        "$n.guardRv"
      ]
    },
    {
      "id": "annualGovRentHkd",
      "op": "logic.if",
      "args": [
        "$n.hasGovRent",
        "$n.govRent3PctRaw",
        "$n.zeroVal"
      ]
    },
    {
      "id": "quarterlyGovRentHkd",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualGovRentHkd",
        "$p.one",
        "$p.four"
      ]
    },
    {
      "id": "annualTotalPayableHkd",
      "op": "math.add",
      "args": [
        "$n.annualNetRatesHkd",
        "$n.annualGovRentHkd"
      ]
    },
    {
      "id": "q1NetRates",
      "op": "math.sub",
      "args": [
        "$n.quarterlyGrossRatesHkd",
        "$n.q1ConcessionHkd"
      ]
    },
    {
      "id": "q2NetRates",
      "op": "math.sub",
      "args": [
        "$n.quarterlyGrossRatesHkd",
        "$n.q2ConcessionHkd"
      ]
    },
    {
      "id": "q1TotalPayableHkd",
      "op": "math.add",
      "args": [
        "$n.q1NetRates",
        "$n.quarterlyGovRentHkd"
      ]
    },
    {
      "id": "q2TotalPayableHkd",
      "op": "math.add",
      "args": [
        "$n.q2NetRates",
        "$n.quarterlyGovRentHkd"
      ]
    },
    {
      "id": "q3q4TotalPayableHkd",
      "op": "math.add",
      "args": [
        "$n.quarterlyGrossRatesHkd",
        "$n.quarterlyGovRentHkd"
      ]
    },
    {
      "id": "monthlyEquivalentHkd",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualTotalPayableHkd",
        "$p.one",
        "$p.twelve"
      ]
    },
    {
      "id": "surchargeDiff",
      "op": "math.sub",
      "args": [
        "$n.annualGrossRatesHkd",
        "$n.flat5Rates"
      ]
    },
    {
      "id": "surchargeClamped",
      "op": "math.max",
      "args": [
        "$n.surchargeDiff",
        "$p.zero"
      ]
    },
    {
      "id": "progressiveSurchargeHkd",
      "op": "logic.if",
      "args": [
        "$n.isDomestic",
        "$n.surchargeClamped",
        "$n.zeroVal"
      ]
    },
    {
      "id": "isAbove550k",
      "op": "logic.gt",
      "args": [
        "$in.rateableValueHkd",
        "$p.tier1LimitCents"
      ],
      "requires": [
        "$n.guardRv"
      ]
    },
    {
      "id": "isAbove800k",
      "op": "logic.gt",
      "args": [
        "$in.rateableValueHkd",
        "$p.tier2LimitCents"
      ],
      "requires": [
        "$n.guardRv"
      ]
    },
    {
      "id": "domMarginalLowOrMid",
      "op": "logic.if",
      "args": [
        "$n.isAbove550k",
        "$p.eight",
        "$p.five"
      ]
    },
    {
      "id": "domMarginalRate",
      "op": "logic.if",
      "args": [
        "$n.isAbove800k",
        "$p.twelve",
        "$n.domMarginalLowOrMid"
      ]
    },
    {
      "id": "marginalRateRaw",
      "op": "logic.if",
      "args": [
        "$n.isDomestic",
        "$n.domMarginalRate",
        "$p.five"
      ]
    },
    {
      "id": "marginalRatePct",
      "op": "math.add",
      "args": [
        "$n.marginalRateRaw",
        "$p.zero"
      ]
    },
    {
      "id": "isRvPositive",
      "op": "logic.gt",
      "args": [
        "$in.rateableValueHkd",
        "$p.zero"
      ],
      "requires": [
        "$n.guardRv"
      ]
    },
    {
      "id": "safeRvDivisor",
      "op": "logic.if",
      "args": [
        "$n.isRvPositive",
        "$in.rateableValueHkd",
        "$p.one"
      ]
    },
    {
      "id": "effectiveRatesBpsRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualNetRatesHkd",
        "$p.tenThousand",
        "$n.safeRvDivisor"
      ]
    },
    {
      "id": "effectiveRatesBps",
      "op": "logic.if",
      "args": [
        "$n.isRvPositive",
        "$n.effectiveRatesBpsRaw",
        "$n.zeroVal"
      ]
    },
    {
      "id": "effectiveTotalBpsRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualTotalPayableHkd",
        "$p.tenThousand",
        "$n.safeRvDivisor"
      ]
    },
    {
      "id": "effectiveTotalBps",
      "op": "logic.if",
      "args": [
        "$n.isRvPositive",
        "$n.effectiveTotalBpsRaw",
        "$n.zeroVal"
      ]
    }
  ],
  "outputs": [
    {
      "id": "tier1RatesHkd",
      "ref": "$n.tier1RatesHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "tier2RatesHkd",
      "ref": "$n.tier2RatesHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "tier3RatesHkd",
      "ref": "$n.tier3RatesHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualGrossRatesHkd",
      "ref": "$n.annualGrossRatesHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "quarterlyGrossRatesHkd",
      "ref": "$n.quarterlyGrossRatesHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "q1ConcessionHkd",
      "ref": "$n.q1ConcessionHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "q2ConcessionHkd",
      "ref": "$n.q2ConcessionHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalConcessionHkd",
      "ref": "$n.totalConcessionHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualNetRatesHkd",
      "ref": "$n.annualNetRatesHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualGovRentHkd",
      "ref": "$n.annualGovRentHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "quarterlyGovRentHkd",
      "ref": "$n.quarterlyGovRentHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualTotalPayableHkd",
      "ref": "$n.annualTotalPayableHkd",
      "type": "money",
      "primary": true
    },
    {
      "id": "q1TotalPayableHkd",
      "ref": "$n.q1TotalPayableHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "q2TotalPayableHkd",
      "ref": "$n.q2TotalPayableHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "q3q4TotalPayableHkd",
      "ref": "$n.q3q4TotalPayableHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "monthlyEquivalentHkd",
      "ref": "$n.monthlyEquivalentHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "progressiveSurchargeHkd",
      "ref": "$n.progressiveSurchargeHkd",
      "type": "money",
      "primary": false
    },
    {
      "id": "marginalRatePct",
      "ref": "$n.marginalRatePct",
      "type": "integer",
      "primary": false
    },
    {
      "id": "effectiveRatesBps",
      "ref": "$n.effectiveRatesBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "effectiveTotalBps",
      "ref": "$n.effectiveTotalBps",
      "type": "integer",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));

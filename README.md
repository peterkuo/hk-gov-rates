# HK Rates & Gov Rent Calc (`hk-gov-rates`)

**Live App**: https://peterkuo.github.io/hk-gov-rates/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable calculator for Hong Kong (`HK` region only) **Rates (差餉)** and **Government Rent (地租)** assessed by the Hong Kong Rating and Valuation Department (RVD).

> **Disclaimer**: For local estimation reference only — not official legal, tax, or valuation advice. Models HK RVD progressive domestic Rates (5% / 8% / 12% tiers effective 1 Jan 2025), flat 5% non-domestic Rates, 3% Government Rent (Cap. 515), and 2025–2026 / 2026–2027 Budget quarterly Rates concessions.

## Features

- **Progressive Domestic Rates (5% / 8% / 12%)**:
  - First `HK$550,000` of annual Rateable Value (RV) at **5%**
  - Next `HK$250,000` (`HK$550,001 – HK$800,000`) at **8%**
  - Remainder above `HK$800,000` at **12%**
  - Toggle to **Non-domestic (Flat 5%)** for shops, offices, and commercial properties.
- **3% Government Rent (Cap. 515)**: Toggle 3% Government Rent applicable vs. exempt (`0%`). Rates concessions strictly apply to **Rates only**, never Government Rent.
- **Quarterly Concessions & Demand Schedule (Q1–Q4)**: Built-in presets for `2025–26 ($500 × 1Q)`, `2026–27 ($500 × 2Q)`, `Full Year ($500 × 4Q)`, `None ($0)`, plus custom quarterly cap & quarters override inside **Help (`?`)**.
- **Interactive SVG Curve**: Visualizes annual total payable across `HK$100k–$1.20M` RV against the legacy flat 5% reference line, highlighting the `$550k` (8%) and `$800k` (12%) thresholds.
- **100% Local & Offline**: All inputs and preferences stay in browser `localStorage`. Zero runtime CDN dependencies.
- **Languages**: Supports Traditional Chinese (`zh-TW`, matching `zh-HK`/`zh-MO`/`zh-Hant`) and English (`en`), with unsupported primary languages falling back to `en`.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/hk-gov-rates/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)

# COINCUBE investor deck

The pre-seed presentation at [deck.coincube.io](https://deck.coincube.io) is a static site. Open `index.html` in a browser to present offline. All fonts and images are local.

Use the arrow buttons, arrow keys, Space, Page Up/Down, or a horizontal swipe to navigate. Home and End jump to the first and last slides. Tap the left third of a slide to go back or tap the remaining area to advance. Select a product screenshot to open it at full resolution. Select the cover cube to pause or resume it. Reduced motion displays a still cube. A slide URL such as `index.html#vault` opens that slide directly. Browser print produces one slide per page.

## Assets and copy

- The [production website](https://coincube.tech) supplies the monochrome lockups, app icon, palette and typography. Locally served IBM Plex files include their license in `assets/fonts`.
- The rotating Ember block and its SVG fallback come from frontend PR 150, revision `4a9c9547eacc1b70839098c7e32d077faf608a15`. The favicon and highlight clipping follow frontend PR 202 (`eec14e9d351f17a053acddf04026e73af718c637`).
- Desktop and Spark use the production site’s dark overview and Spark captures from frontend revision `e6555702935ab7bde20287b73c172f764d1d44b4`. Vault uses the native app’s rendered overview fixture. All balances are synthetic. Mobile’s “Approval needed” screen comes from the 1.1.0 (51) store capture set. “Approve this payment?” comes from the app’s light-mode signing review screen rendered with a synthetic transaction.

Historical artwork remains in place for archival use. Keep presentation assets in `assets/` and exclude the historical collection from investor exports.

## Review and export

Run `npm install`, `npx playwright install chromium` and `npm test`. Set CHROME to an existing Chromium executable to use it instead. No dependencies are needed to present. Print in Chromium using the stylesheet’s page size with headers and footers off. Review all 16 pages. GitHub Pages deploys pushes to main.

[Spark’s USDB documentation](https://www.spark.money/glossary/usdb-stablecoin) and [payout description](https://www.spark.money/research/usdb-stablecoin) were checked on 21 December 2026. Flashnet funds variable daily BTC rewards for eligible wallets, with a 10 USDB minimum and a 500,000 USDB qualifying limit. Rewards do not contribute to COINCUBE revenue.

## Evidence reviewed 18 December 2026

- [Product facts](https://coincube.tech/product-facts.json), [Mobile](https://coincube.tech/mobile), [security](https://coincube.tech/security) and [Connect](https://coincube.tech/connect) describe the signing boundary. Desktop source is public. Connect is closed source. Mobile is in beta. Connect can see metadata and some extended public keys. Encrypted storage does not ensure transaction privacy.
- [Desktop](https://github.com/coincubetech/coincube-desktop) README and docs/USAGE.md describe alternative keys, relative block delays and refreshing outputs. The example rounds block times at ten minutes per block. Whoever meets a path can spend even while the owner is alive. A local recovery requires usable signers and wallet configuration. A hosted copy alone depends on Connect.
- [Pricing](https://coincube.tech/pricing) describes Free and Estate, invitation rights, continuous coverage, the introductory window and retrieval conditions. Only subscriptions count toward modeled ARR. The founder capped the offer at 500 paying households on 21 December 2026. The projection assumes all 500 renew at $50 annually and remaining paid households subscribe at $200 annually.
- Compare [Casa](https://docs.casa.io/wealth-security-protocol/chosen-features/inheritance), [Nunchuk](https://nunchuk.io/howtoclaim), [Unchained](https://help.unchained.com/unchained-inheritance-materials), [Liana](https://wizardsardine.com/blog/what-is-liana/) and [Sparrow](https://sparrowwallet.com/features/). These are selected capabilities, not an exhaustive feature comparison.
- [River’s adoption research](https://river.com/learn/files/river-bitcoin-adoption-report-2025.pdf) estimates ownership and self-custody. [Cerulli’s forecast](https://www.cerulli.com/press-releases/cerulli-anticipates-124-trillion-in-wealth-will-transfer-through-2048) spans asset classes. Neither measures households willing to buy Estate. The scale scenarios use annual list price only.
- [Satlantis team](https://www.satlantis.io/about) and [Itron’s June 2024 filing](https://www.sec.gov/Archives/edgar/data/780571/000078057124000043/itri-20240630.htm) provide company background. Role dates, projections, budget and runway come from the founder brief.

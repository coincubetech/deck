# COINCUBE investor deck

The pre-seed presentation at [deck.coincube.io](https://deck.coincube.io) is a static site. Open `index.html` in a browser to present offline. All fonts and images are local.

Use the arrow buttons, arrow keys, Space, Page Up/Down, or a horizontal swipe to navigate. Home and End jump to the first and last slides. Tap the left third of a slide to go back or tap the remaining area to advance. Select a product screenshot to open it at full resolution. Select the cover cube to pause or resume it. Reduced motion displays a still cube. A slide URL such as `index.html#vault` opens that slide directly. Browser print produces one slide per page.

## Assets and copy

- The [brand guide](https://coincube.tech/brand) supplies the monochrome lockups, app icon, palette and typography. Locally served IBM Plex files include their license in `assets/fonts`.
- The rotating Ember block and its SVG fallback come from frontend PR 150, revision `4a9c9547eacc1b70839098c7e32d077faf608a15`.
- Desktop, Vault and Spark images use the native app’s rendered overview fixtures with synthetic wallet data. Mobile’s “Approval needed” screen comes from the 1.1.0 (51) store capture set. “Approve this payment?” comes from the app’s light-mode signing review screen rendered with a synthetic transaction.
- COINCUBE’s [public product facts](https://coincube.tech/product-facts.json) describe a prelaunch product. The deck presents the Founding Member Estate pricing ($5/mo or $50/yr, locked while subscribed, with Pro hidden at launch) and the Year-1 dual-engine revenue model alongside the carried-forward SAFE terms and planned allocations.

GitHub Pages deploys the site when changes merge into `main`.

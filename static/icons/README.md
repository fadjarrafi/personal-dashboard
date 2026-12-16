# PWA icons

- `icon.svg` — the master icon (ink-blue tile, paper page with three lines).
- `maskable.svg` — same mark on a full-bleed tile, kept inside the 80% safe zone
  for Android's `maskable` purpose.
- `icon-192.png`, `icon-512.png`, `maskable-512.png`, `apple-touch-icon.png` —
  rasterised from the SVGs, because many Android launchers and iOS render PNG
  better than SVG.

After changing an SVG, re-render the PNGs at the same sizes and keep
`static/manifest.webmanifest`, the `manifest.icons` block in `vite.config.ts`
and the `apple-touch-icon` link in `src/app.html` in sync.

Maskable preview: https://maskable.app

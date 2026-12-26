# SnapPolish + Redact

**Live app:** https://peterkuo.github.io/snap-polish/  
**Directory:** https://peterkuo.github.io/webApps/  
**Status:** `v005`

A zero-server, instant screenshot beautifier and irreversible redaction workstation built for phones, tablets, and desktops. Paste (`Ctrl+V` / `⌘V`), drag & drop, or import a screenshot to overwrite sensitive pixels destructively, add spotlight callouts, frame it with curated gradients and an optional macOS window bar, and export a clean PNG with EXIF/GPS metadata stripped automatically.

## Features

- **Ready in 3 seconds:** Opens with a realistic built-in SaaS demo screenshot (all fictional placeholder data) so you can immediately drag to redact and export.
- **Irreversible pixel-level redaction:** Mosaic (`1`) uses block-averaged `getImageData`/`putImageData` pixel overwrites; Blur (`2`) uses multi-pass downsample/upsample resampling; Solid Blackout (`3`) permanently overwrites with pure `#000000` (leaks zero shape or text length). Zero CSS filters or reversible overlays.
- **Spotlight annotations & full history:** Red callout boxes (`4`), spotlight arrows (`5`), auto-incrementing ① ② ③ step badges (`6`), plus full Undo (`Ctrl+Z` / `⌘Z`) and Redo (`Ctrl+Y` / `Ctrl+Shift+Z` / `⌘Shift+Z`) snapshot history (including recovery right after Clear).
- **One-click polish or raw redact:** Switch instantly between **Polished** (8 curated backgrounds including true alpha transparency, padding, corner radius, shadow depth, and editable macOS window title bar) and **Raw Redact** (zero padding, no chrome). Preferences persist locally via `localStorage` (images are never stored).
- **Automatic EXIF/GPS stripping:** Every imported, dropped, or pasted image is redrawn onto a clean Canvas locally before export.
- **Instant export & sharing:** `Ctrl+C` / `⌘C` copies PNG straight to clipboard (with automatic download fallback when Clipboard API is restricted), Export PNG downloads cleanly via `toBlob`, and Share sends the redacted PNG via Web Share API when supported.
- **Offline-first PWA:** Works offline after first load and ships with a portable single-file HTML download (`Ctrl+S` / `⌘S`).

## Languages & Release Note

`v005` ships with full **18-language UI**, all 18 `webapp-kit` help/update locales, localized gradient names, 18 directory names in `tools/directory-names.json`, a streamlined single-row header with a floating canvas tool dock, cached pixel-redaction rendering, capability-gated native file sharing, R2 defensive hardening (`schemaVersion`, global error recovery, WCAG AA contrast, 44px touch targets, Top Layer Toast, reduced motion, `?`/`Esc` shortcuts), and GitHub Actions CI verification.

## Platforms & Add to Home Screen

- **iPhone / iPad (Safari):** Share → Add to Home Screen → Add.
- **Android (Chrome):** Menu (`⋮`) → Install or Add to Home screen.
- **Desktop:** Use directly in any modern browser or press `Ctrl+S` / `⌘S` to download the fixed offline HTML copy.

## Privacy & Analytics

- **100% local image processing:** Screenshots never leave your device.
- **Analytics:** Only the public GitHub Pages site sends one privacy-respecting page view ping to [GoatCounter](https://taione.goatcounter.com) using the fixed path `/snap-polish/`. No URL parameters, image data, or user input are ever sent. Local previews, iframes, and offline HTML files never report analytics.

## Author & License

I write under the pen name **TaiOne**, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they bring Taiwan a little closer to your heart.

Licensed under the [MIT License](./LICENSE) — © 2026 TaiOne.

## Development

```powershell
# Generate brand icons (180, 192, 512)
node tools/icons.mjs

# Prepare preview version & single-file offline.html
node tools/prepare-preview.mjs

# Run automated unit & compliance tests
node --test tools/verify.mjs

# Run browser smoke test (used by GitHub Actions CI with Playwright)
node tools/smoke.mjs

# Start local preview server
node tools/preview.mjs
```

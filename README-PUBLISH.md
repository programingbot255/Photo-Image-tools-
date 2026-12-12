# Publish this hardened build on GitHub Pages

Your site: https://programingbot255.github.io/Photo-Image-tools-/

This ZIP is the hardened (minified/mangled) production version.
Keep the readable VS Code ZIP private — publish only this one.

New in this version:
- Installable Android app (PWA): visitors tap "Install app" in the
  header (or Chrome menu -> Install app / Add to Home screen) and get
  the green logo icon on their home screen, full-screen, working
  offline after the first visit. Long-press the icon for Passport /
  Exact KB / Enhancer shortcuts. No Play Store or server needed;
  site.webmanifest + sw.js use relative paths, so they work on this
  GitHub Pages subpath. New versions show a "New version available"
  note instead of reloading mid-download.
- Site logo next to the website name, plus favicon / home-screen
  icons as SVG text files (assets/logo.svg, icon.svg, maskable.svg;
  the Apple touch icon is a PNG embedded in index.html). This build
  is binary-free: every file is UTF-8 text, including the AI model
  weights (weights.b64, decoded in the browser), so the whole site
  can be uploaded to GitHub as text — nothing needs manual binary
  uploads.
- Passport / admission photo maker (300x300, 35x45mm, 2x2in, stamp,
  zoom/move framing, A4 print sheet)
- Compress image to an exact KB size (10/20/50/100 KB or any target)
- Background remover: plain mode only — the AI option has been
  removed. Rebuilt segmentation: border-colour clusters plus a
  subject front from the centre compete in an edge-aware flood,
  so the body is kept (white shirt on a light background too)
  and gradient/multi-colour backgrounds are removed instead of
  nothing happening. Sensitivity defaults to 50; lower it if
  part of the subject is missing, raise it if background remains.
  Transparent PNG, white, blue or custom colour output.
  (The photo enhancer's AI 2x/3x/4x enlarge is unchanged.)
- Photo to text OCR (Bangla + English)
- Plus everything from before: image converter/resize, customizable
  photo enhancer with AI 2x/3x/4x, PDF, Excel, documents, ZIP, QR...

## Steps

1. Unzip this file.
2. Open your GitHub repository `Photo-Image-tools-`.
3. Upload **everything inside the unzipped folder** to the root of the
   repository — `index.html` must sit at the top level, next to the
   `assets`, `css` and `js` folders, `sw.js` and `site.webmanifest`.
   Do not upload the ZIP itself, and do not put the files inside an
   extra sub-folder.
   - On GitHub: **Add file → Upload files**, drag in `index.html`,
     `sw.js`, `site.webmanifest`, `THIRD_PARTY_NOTICES.md`, this
     README, and the whole `assets`, `css` and `js` folders, then
     **Commit changes**. Replace old files with the same names.
4. In the repository, go to **Settings → Pages** and make sure the
   source is your main branch, root folder (`/ (root)`).
5. Wait 1–2 minutes, then open
   https://programingbot255.github.io/Photo-Image-tools-/
   If you still see the old version, hard-refresh (Ctrl+Shift+R)
   or open it in a private/incognito window.

## Notes

- No server needed: GitHub Pages hosts it for free.
- All tools run in the visitor's browser; files are not uploaded.
- The old js/vendor/mediapipe/ folder is no longer used; you can
  delete it from the repository. Only OCR loads its free
  open-source engine from a CDN on first use, then the browser
  caches it.
- The code is minified and mangled with right-click / view-source /
  save-page deterrents, so casual copying is hard. Honest limit:
  browser code can never be made impossible to inspect without a
  private server — this is the strongest no-server protection.

© 2026 Tanvir — all rights reserved.

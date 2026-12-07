# Image, PDF, Excel Converter

Free converter tools that run fully in your browser. Your files are
processed on your own device and are not uploaded anywhere.

## Project structure

```text
image-pdf-excel-converter/
├── index.html        Page markup (all tool panels)
├── css/
│   └── style.css     All styles
├── js/
│   └── app.js        All app logic
├── .vscode/          VS Code settings + recommended extensions
└── README.md         This file
```

## How to test in VS Code

1. Unzip this folder anywhere on your computer.
2. Open VS Code → **File → Open Folder…** → select the
   `image-pdf-excel-converter` folder.
3. Install the **Live Server** extension (VS Code will suggest it,
   because it is listed in `.vscode/extensions.json`).
4. Right-click `index.html` → **Open with Live Server**.
   The site opens in your browser, usually at
   `http://127.0.0.1:5500/index.html`.
5. Edit any file and save — Live Server reloads the page
   automatically.

No Live Server? Any static server works, for example:

```bash
python3 -m http.server 5500
```

Then open `http://localhost:5500` in your browser.
On Windows, `python -m http.server 5500` may be the right command.

> Opening `index.html` by double-clicking can also work, but a local
> server (Live Server) is the correct way to test, so downloads and
> PDF tools behave the same as on a real website.

## Notes

- **Internet is needed for some tools.** PDF, Excel, ZIP, QR code and
  Word (.docx) features load open-source libraries (PDF-Lib, PDF.js,
  SheetJS, JSZip, Mammoth, QRCode.js) from the cdnjs CDN when you use
  them. Image resize/convert and the text tools work offline.
- **This is the readable development version**, formatted for VS Code.
  The right-click / view-source blockers from the public page are
  removed here so you can inspect and debug freely.
- **Do not publish this readable version publicly** if you do not want
  people copying the code easily. Publish the minified production
  version instead, and keep this folder private.
- Variable names in `js/app.js` are short (for example `a`, `C`, `E`)
  because the file was formatted from the minified production build.
  Indentation and structure are clean; names were left untouched so
  the working logic did not change.

## Tools included

- **Images:** batch PNG/JPG/WebP conversion, resize (presets like
  300×300 plus any custom size, no-crop padding by default), rotate,
  flip, filters, watermark, ICO favicon maker, ZIP download
- **PDF:** images to PDF, merge, split, rotate, pages to images,
  text extraction, watermark, page numbers
- **Excel & data:** Excel/CSV/TSV/JSON/HTML/Markdown conversion
- **Documents:** Word .docx, Markdown, HTML and text preview/export
- **Audio & video:** trim audio, convert to WAV, waveform image,
  capture video frames
- **ZIP & files:** create/open ZIPs, file hashing, file ↔ Base64
- **Text & utilities:** JSON formatter, Base64, URL encode, QR code,
  password/UUID generator, color tools, unit converter, JWT decoder

© 2026 Tanvir. All rights reserved.

# Luma Circle

A floating Windows desktop circle for private, offline file conversion. Click to reveal twelve output formats, then drop files onto the format you want.

![Luma Circle expanded](docs/luma-circle.png)

## Use the Windows app

Download **Luma-Circle-1.3.0.exe** from this repository's Releases and open it. No installation or account is needed. The app is unsigned, so Windows may show an unrecognized-app message.

- Click the circle to reveal the output formats.
- Drop one or more files onto a format to convert automatically.
- Drag the center or rim to move it. Its position is remembered after restarting.
- Right-click for **Open output folder**, **Choose output folder**, **Always on top**, **Help**, or **Quit**.

Converted files save to **Downloads → Luma Conversions** by default. Existing files are never overwritten; duplicate names receive a number. Quit an older running version before opening an update.

## Formats

Every supported input can convert to any of these twelve outputs:

**DOCX · PDF · TXT · Markdown · HTML · PNG · JPEG · WebP · XLSX · CSV · TSV · JSON**

| Input family | Supported files |
| --- | --- |
| Documents | PDF, DOCX, TXT, MD, HTML, HTM |
| Images | PNG, JPG, JPEG, WebP, BMP, GIF |
| Workbooks | XLSX, XLS, XLSM, XLSB, XLT, XLTX, XLTM, Excel 2003 XML, ODS |
| Data | CSV, TSV, JSON |

Text-to-Excel detects tabs, commas, semicolons, pipes or consistently aligned spaces. Ordinary text uses one row per line. Images and scanned PDF pages use bundled offline **English OCR**. Documents and workbooks can render as page images; multiple image pages are saved in a ZIP. Same-format drops save a copy.

Review OCR results and inferred table columns. Text exports do not preserve complex document layouts or embedded images. Workbook exports use cell values and cached formula results; macros, charts and styling are not retained. CSV, TSV and JSON use the first worksheet, table or page. GIF conversion uses the first frame. Some Unicode PDF exports use rendered page images. Blank images can produce empty text files.

Legacy Word DOC, presentations, audio, video and other unlisted formats are outside the app's scope. Drop the workbook file itself rather than an Excel application shortcut.

## Build

Requires **Windows x64** and **Node.js 22.12 or later**. Internet access is needed to install dependencies; the built app works offline.

~~~powershell
npm ci
npx install-electron --no
npm run build
npm start
~~~

Create the portable Windows executable:

~~~powershell
npm run package
~~~

The executable is written to the release folder. Executables and generated build files are excluded from Git history; distribute the portable executable as a GitHub Release asset.

## Checks

~~~powershell
npm test
npm run test:movement
npm run test:excel
~~~

The suites cover 180 core input/output combinations, 108 workbook conversions, OCR, delimiter detection, Unicode and leading-zero preservation, file drops, automatic saving, center dragging, menu behavior, monitor coordinates and saved placement. Tests use synthetic files and isolated profiles.

## Limits and implementation

- 25 MB per input file; 100 PDF or rendered image pages; 40 megapixels per input image.
- 50 queued files; 120 MB per image export.
- Workbooks: 200,000 rows, 1,000 columns and 2 million cells across all worksheets.

Electron hosts a sandboxed renderer with context isolation and Node integration disabled. A restrictive Content Security Policy keeps the app local. A small native bridge handles window movement, preferences and output saving. No file-upload service or API key is used.

Fonts and bundled libraries retain their own licenses. The Noto Sans font license is in the assets/fonts folder; application builds include generated third-party notices.

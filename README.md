![Luma Circle — Your files. A fresh format.](docs/banner.png)

# Luma Circle

**A floating, glass-style Windows file converter.** Click the circle, drop a file onto an output format, and keep the conversion on your device.

[![Release](https://img.shields.io/github/v/release/aymenki/luma-circle?color=8b72cf)](https://github.com/aymenki/luma-circle/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-8b72cf)](LICENSE)
![Windows x64](https://img.shields.io/badge/platform-Windows_x64-6b8bb8)
![Offline conversion](https://img.shields.io/badge/conversion-offline-589a83)
[![Windows signature: unsigned](https://img.shields.io/badge/Windows_signature-unsigned-d28b3f)](docs/CODE_SIGNING.md)

**[Download the Windows app](https://github.com/aymenki/luma-circle/releases/latest)** · [User guide](docs/USER_GUIDE.md) · [Signing and checksums](docs/CODE_SIGNING.md) · [Privacy](docs/PRIVACY.md)

## Screenshots

| Floating circle | Format menu | Completed conversion |
|:---:|:---:|:---:|
| <img src="docs/luma-circle-collapsed.png" width="100" alt="The compact floating Luma circle"> | <img src="docs/luma-circle.png" width="260" alt="Twelve output formats surrounding the circle"> | <img src="docs/luma-circle-converted.png" width="420" alt="Example CSV converted and saved as an Excel workbook"> |

The screenshots show the actual renderer with synthetic data. The banner is original project artwork. No personal documents or desktop contents are shown.

## Get started

1. Download **Luma-Circle-1.4.0.exe** from [Releases](https://github.com/aymenki/luma-circle/releases/tag/v1.4.0). No installation or account is needed.
2. Quit an older running circle before opening an update. The portable bundle may take a moment to extract.
3. Click the circle and drop files onto the format you want. Conversion and saving start automatically.
4. Hold and drag the center or rim to move it. Its position is remembered after restarting.

**Where are my files?** By default: **Downloads → Luma Conversions**. The **Activity** card shows the exact saved path. Use **Open file** or **Open folder** on a result. Click **Change folder** in Activity, or use **Choose output folder…** in Options. Existing output files receive a number rather than being overwritten.

The current Windows release is **unsigned**. A SHA-256 checksum is provided; it is an integrity check, not a trusted publisher certificate. [Read the signing status and verification instructions.](docs/CODE_SIGNING.md)

## Features

- Twelve output formats, selected by dropping onto a circle.
- Document, image, spreadsheet and structured-data conversion.
- Offline English, French, Arabic and mixed-language OCR.
- TXT-to-Excel column detection and support for older Excel workbooks.
- Movable, always-on-top widget with remembered placement.
- Activity card with per-file progress, Cancel, Retry and full saved paths.
- Open file/Open folder actions and a configurable destination.
- Editable PDF → Word reconstruction with detected tables, images and font sizes, plus a page-appearance mode.
- Branded Windows icon, system tray controls and Ctrl+Shift+Space to restore the circle.
- Automatic saving, batch input and ZIP export for multiple image pages.

## Supported formats

**Outputs:** DOCX · PDF · TXT · Markdown · HTML · PNG · JPEG · WebP · XLSX · CSV · TSV · JSON

| Input family | Supported files |
| --- | --- |
| Documents | PDF, DOCX, TXT, MD, HTML, HTM |
| Images | PNG, JPG, JPEG, WebP, BMP, GIF |
| Workbooks | XLSX, XLS, XLSM, XLSB, XLT, XLTX, XLTM, Excel 2003 XML, ODS |
| Data | CSV, TSV, JSON |

Every supported input can be sent to any output circle. For example: PDF → Word, TXT → Excel, XLS → PDF, a document → PNG, or an image → text through OCR. Same-format drops save a copy.

### Conversion details

- Text-to-Excel detects tabs, commas, semicolons, pipes or consistently aligned spaces. Other text uses one row per line.
- Choose the OCR language before dropping files. Review recognized text and inferred table columns.
- PDF → Word **Editable text & tables** reconstructs selectable text, inferred tables, source images and font sizes. Complex columns, rotations and spacing may change. **Page appearance** embeds page images in Word; its text is not editable. Other text exports extract text and table values.
- Workbook exports use cell values and cached formula results. Macros, charts and styling are not retained.
- CSV, TSV and JSON use the first worksheet, table or page. Multi-page image exports use a ZIP; GIF conversion uses the first frame.
- Some Unicode PDF exports use rendered page images. Blank images may produce empty text files.
- Legacy Word DOC, presentations, audio, video and unlisted formats are outside the app's scope.

## Code signing policy

We are preparing an application to SignPath Foundation. Approval and signing are not active; current releases remain unsigned. Read the [Code signing policy](docs/CODE_SIGNING_POLICY.md) for proposed roles, build controls and conditional attribution.

## License, signing and release information

| Item | Current status |
| --- | --- |
| Project license | [MIT](LICENSE) — use, modify and share under its terms |
| Windows Authenticode signature | **NotSigned** for v1.4.0 |
| SHA-256 | Included with the [Windows release](https://github.com/aymenki/luma-circle/releases/tag/v1.4.0) |
| Independent security certification | None claimed |
| Software bill of materials | [CycloneDX dependency inventory](docs/sbom.cdx.json) |
| Third-party terms | [Notices](THIRD-PARTY-NOTICES.txt) and [dependency reference](docs/DEPENDENCIES.md) |

See the [release-integrity record](docs/release-integrity.json) for the exact filename, size, SHA-256 and signature status. A real trusted Windows signature requires an issued code-signing certificate or signing service. [Setup instructions](docs/CODE_SIGNING.md) are provided; no self-signed certificate is presented as trusted certification.

## Build from source

Requires **Windows x64** and **Node.js 22.12 or later**. Internet is needed to install dependencies; packaged conversion and OCR work offline.

~~~powershell
npm ci
npx install-electron --no
npm run build
npm start
~~~

Create the portable executable:

~~~powershell
npm run package
~~~

The build is written to the release folder. Generated executables are distributed as GitHub Release assets rather than committed into Git history.

## Validation

~~~powershell
npm test
npm run test:excel
npm run test:features
npm run test:movement
~~~

Local development checks covered **180 core conversion combinations**, **108 workbook conversions**, 21 new feature checks, movement, saved placement, multilingual OCR, delimiter detection and file saving. The dependency-advisory snapshot reported **0 vulnerabilities on 28 November 2026**. These checks are not independent security certification. [Results, evidence and limitations](docs/VALIDATION.md).

Recreate the screenshots after building with **npm run docs:screenshots**.

## Limits

| Item | Limit |
| --- | --- |
| Input file | 25 MB |
| PDF or rendered image export | 100 pages |
| Input image | 40 megapixels |
| Queued files | 50 |
| Image export | 120 MB |
| Workbook | 200,000 rows, 1,000 columns, 2 million cells across all worksheets |

## Project information

- [User guide and troubleshooting](docs/USER_GUIDE.md)
- [Privacy and local data](docs/PRIVACY.md)
- [Security policy](SECURITY.md)
- [Code-signing setup](docs/CODE_SIGNING.md)
- [Dependencies and notices](docs/DEPENDENCIES.md)
- [Validation](docs/VALIDATION.md)
- [Changelog](CHANGELOG.md)
- [Contributing](CONTRIBUTING.md)
- [Report a bug](https://github.com/aymenki/luma-circle/issues/new/choose)

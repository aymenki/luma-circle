# Changelog

## 1.4.0 — 2026-11-28

- Added a glass activity card with full saved paths, Open file/Open folder and destination selection.
- Added visible batch progress, per-file Cancel/Retry, Cancel all and Clear finished. Conversions use isolated renderer processes so active work can be cancelled without freezing the circle.
- Added offline French, Arabic and mixed-language OCR alongside English, with remembered settings.
- Improved PDF → Word with font sizes/styles, inferred tables and source images. Added explicit page-appearance mode using non-editable page images.
- Added a branded multi-resolution Windows icon, system tray controls and a recovery shortcut.
- Preserved the movable floating circle and existing format support. The release remains unsigned pending a trusted signing certificate or service.


## 1.3.0

- Added legacy Excel XLS, macro-enabled XLSM, binary XLSB, templates, Excel XML and ODS input support.
- Preserved workbook cell values, leading zeros, Unicode and cached formula values in the workbook regression suite.
- Improved unsupported-file and Excel-shortcut guidance.

## Earlier development builds

These preceded the first GitHub release.

- **1.2.0:** center dragging, remembered placement, monitor-coordinate support and restoring the chosen spot after expanding near an edge.
- **1.1.0:** cross-format document/data conversions, TXT-to-Excel column detection, page-image rendering and offline English OCR.
- **1.0.0:** floating glass circle, format drop targets and automatic output saving.

## Repository documentation update

- Added the MIT license, a public project page, original banner artwork and real renderer screenshots.
- Added user, privacy, contribution, security, signing, dependency and validation documentation.
- Added release-integrity metadata, third-party notices and a CycloneDX dependency inventory.
- The v1.3.0 executable remains unchanged and unsigned. No trusted publisher certificate or independent security certification has been added.

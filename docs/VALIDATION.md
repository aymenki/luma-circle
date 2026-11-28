# Validation record

This page records local development checks for the application in **v1.4.0**. It is not a third-party audit, Microsoft certification, signed build attestation or warranty.

| Check | Result | Evidence |
| --- | --- | --- |
| Core conversion matrix | 180 input/output combinations passed | [Result JSON](validation/core-results.json), electron/test-universal.cjs |
| New 1.4 features | 21 checks passed against the packaged app, including multilingual OCR, active cancellation, saved paths and Word reconstruction | [Result JSON](validation/features-1.4.json), electron/test-features.cjs |
| Workbook conversions | 108 combinations passed across nine workbook formats | [Result JSON](validation/excel-results.json), electron/test-excel.cjs |
| Movement and restart | 12 movement/drop checks plus a fresh-process restoration check passed | electron/test-drag.cjs; development execution results |
| Final package assets | Tested application code matches the final packaged files; project and OCR licenses and all three language models are present | [Package verification](validation/packaged-assets-1.4.json) |
| Documentation demo | example.csv converted to a real example.xlsx before screenshot capture | scripts/capture-previews.cjs |
| Dependency advisory snapshot, 28 Nov 2026 | npm audit reported 0 vulnerabilities for the locked dependency graph | [Audit JSON](validation/npm-audit.json) |
| Release integrity | SHA-256 checked against the uploaded Windows asset | [Integrity record](release-integrity.json) |
| Windows publisher signature, 28 Nov 2026 | NotSigned | [Signing details](CODE_SIGNING.md) |

The conversion checks include delimiter detection, workbook value types, leading zeros, Unicode, cached formula values, HTML script removal, OCR on images/scanned PDFs, multi-page images and format-circle file drops. Movement checks cover click-versus-drag behavior, expanded dragging, edge placement, negative monitor coordinates, saved position and conversion after moving.

## Reproduce the checks

After installing dependencies and building:

```powershell
npm test
npm run test:excel
npm run test:features
npm run test:movement
$env:LUMA_DRAG_RESTORE = '1'
npm run test:movement
Remove-Item Env:LUMA_DRAG_RESTORE
```

Generate the screenshots with **npm run docs:screenshots** after building. They use synthetic data and the actual renderer rather than capturing a user's desktop.

Dependency advisories change over time. An audit snapshot with no reported findings does not establish that the application or its dependencies have no vulnerabilities. The [SBOM](sbom.cdx.json) covers the locked npm graph, including build tooling; it is not an exact binary-content attestation.

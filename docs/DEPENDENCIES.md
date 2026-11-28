# Dependencies and notices

The exact npm graph is locked in [package-lock.json](../package-lock.json). The app bundles conversion libraries, fonts and OCR assets during the build, so packages declared as development dependencies can still contribute code to the distributed app.

| Package | Locked version | Declared license |
| --- | --- | --- |
| electron | 45.5.0 | MIT |
| docx | 9.16.1 | MIT |
| pdfjs-dist | 6.5.438 | Apache-2.0 |
| mammoth | 1.13.0 | BSD-2-Clause |
| jspdf | 4.2.1 | MIT |
| exceljs | 4.4.0 | MIT |
| xlsx | 0.20.3 | Apache-2.0 |
| papaparse | 5.7.1 | MIT |
| fflate | 0.8.3 | MIT |
| tesseract.js | 7.0.0 | Apache-2.0 |
| tesseract.js-core | 7.0.0 | Apache-2.0 |
| @tesseract.js-data/eng | 1.0.0 | MIT |
| @tesseract.js-data/fra | 1.0.0 | MIT |
| @tesseract.js-data/ara | 1.0.0 | MIT |
| @fontsource/manrope | 5.3.0 | OFL-1.1 |
| @fontsource/dm-sans | 5.3.0 | OFL-1.1 |
| electron-builder | 26.18.0 | MIT |
| esbuild | 0.25.12 | MIT |

The bundled English, French and Arabic traineddata come from [naptha/tessdata](https://github.com/naptha/tessdata). The npm wrapper metadata declares MIT; the upstream data repository supplies an [Apache-2.0 license](https://github.com/naptha/tessdata/blob/gh-pages/LICENSE), included in the distributed notices.

Noto Sans is distributed separately with its [SIL Open Font License](../assets/fonts/NotoSans-LICENSE.txt). Third-party notices are collected in [THIRD-PARTY-NOTICES.txt](../THIRD-PARTY-NOTICES.txt); third-party terms remain applicable alongside the project MIT license.

The [CycloneDX software bill of materials](sbom.cdx.json) inventories the locked npm dependency graph, including build tooling. It is not a signed attestation or an exact file-level inventory of the portable executable.

Regenerate it with:

~~~powershell
npm sbom --package-lock-only --sbom-format cyclonedx --sbom-type application
~~~

Read the [validation record](VALIDATION.md) for the dependency-audit snapshot. No independent security certification is claimed.

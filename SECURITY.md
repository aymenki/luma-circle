# Security policy

## Supported version

The current release is **1.3.0**. Please include the app version when reporting a problem.

## Report a vulnerability

Use [GitHub private vulnerability reporting](https://github.com/aymenki/luma-circle/security/advisories/new) for security issues. Do not post private documents, passwords, signing keys or tokens in public issues. Share a minimal synthetic sample and reproduction steps when possible.

## Current signing status

The v1.3.0 Windows executable is **unsigned**. No trusted publisher certificate, Microsoft Store certification, independent security certification or third-party security audit is claimed.

The release includes a SHA-256 checksum. It helps verify that a download matches the release file; it is not a publisher certificate or proof that software is free from vulnerabilities. See [signing and integrity](docs/CODE_SIGNING.md) and the [release integrity record](docs/release-integrity.json).

## File handling

- Conversion and English OCR run locally. The application has no file-upload service or API-key requirement.
- Input files are read for conversion; outputs are written to the selected folder. Existing output filenames receive a number rather than being overwritten.
- The desktop renderer is sandboxed, uses context isolation and has Node integration disabled. The native bridge handles movement, preferences and output saving.
- Converted text, documents and spreadsheet data can still contain the source's content. Review the output before sharing it.
- Macros are not executed or retained by workbook exports. Formula exports use cached results rather than recalculating the workbook.

## Scope and limits

Limits and supported formats are documented in the README. Dependency information and the software bill of materials are in [docs/DEPENDENCIES.md](docs/DEPENDENCIES.md). Local regression checks are documented in [docs/VALIDATION.md](docs/VALIDATION.md); they are not independent certification.

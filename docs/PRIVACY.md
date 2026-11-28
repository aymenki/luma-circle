# Privacy and local data

Luma Circle's conversion code and English, French and Arabic OCR assets run on the device. The application does not implement a document-upload service, remote OCR provider, analytics service or account system. The packaged converter works without an internet connection.

## What the app stores

- Converted files remain in the folder you selected; the default is Downloads → Luma Conversions.
- Preferences store the output folder, widget position, OCR language and PDF-to-Word mode in the app's per-user data directory.
- Filenames, full saved paths, progress, results and error messages can appear in the running interface. The app does not implement a persistent conversion-history database.
- Development tests and screenshot scripts create isolated profiles and synthetic outputs near the checkout. These are not part of the normal user workflow.

Input files are read to perform conversion. Output files contain extracted or rendered source content and should be reviewed before sharing. Deleting the app does not automatically delete converted files.

Dependency installation, GitHub downloads, operating-system security features and any links opened in a browser can involve network access outside the packaged conversion flow. This document describes the application's implemented behavior, not every action of Windows or a user's other software.

See [SECURITY.md](../SECURITY.md) for reporting vulnerabilities. Do not attach private documents to public issues.

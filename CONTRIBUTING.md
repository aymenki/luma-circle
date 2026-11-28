# Contributing

Read the README for setup, supported formats and output limitations. Contributions to Luma Circle are covered by the repository's MIT license; bundled dependencies and fonts keep their own licenses.

## Development

```powershell
npm ci
npx install-electron --no
npm run build
npm start
```

Use Windows x64 and Node.js 22.12 or later. Internet access is needed for dependency installation; packaged conversion and OCR use local assets.

## Validate changes

Run checks that match the changed behavior:

```powershell
npm test
npm run test:excel
npm run test:movement
```

The source also supports a fresh-process placement check:

```powershell
npm run test:movement
$env:LUMA_DRAG_RESTORE = '1'
npm run test:movement
Remove-Item Env:LUMA_DRAG_RESTORE
```

Tests use synthetic files and isolated profiles near the checkout. Do not commit generated files, personal preferences, private sample documents or credentials.

## Issues and pull requests

For a bug, include the app version, Windows version, input extension, selected output and steps to reproduce. Use synthetic or redacted samples. Explain the expected behavior, the actual behavior and relevant validation in a pull request.

Follow [SECURITY.md](SECURITY.md) for vulnerabilities. Keep security-sensitive samples out of public issues.

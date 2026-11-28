# Code signing policy

## Current status

Luma Circle is preparing an application to the SignPath Foundation open-source program. Acceptance, account activation and production signing have not been confirmed. Existing Windows releases are unsigned. This page does not claim current sponsorship or a verified publisher identity.

If accepted and activated, attribution for covered releases will be:

> Free code signing provided by SignPath.io, certificate by SignPath Foundation

The certificate would identify SignPath Foundation as publisher. Signed release notes will identify the signing provider and include the actual Windows signature status.

## Project and team

- Project: [Luma Circle](https://github.com/aymenki/luma-circle), MIT licensed.
- Author, maintainer and reviewer: [aymenki](https://github.com/aymenki).
- Proposed signing approver: [aymenki](https://github.com/aymenki).

The maintainer must use multi-factor authentication for GitHub and SignPath before signing is enabled. This document does not attest that those account settings have been verified. Every production signing request requires the maintainer's explicit approval. Contributions from others must be reviewed before release.

## Build and signing scope

The [Windows build workflow](../.github/workflows/windows-build.yml) defines a Windows build on GitHub-hosted runners from the public source and locked dependencies, runs the conversion checks, and uploads an **unsigned** artifact. Its token has read-only repository access. It does not publish a release or submit a signing request.

After approval, signing integration must verify the build's repository and commit origin and use the provider's issued project configuration. Only the project's own Windows application and distribution executable may be submitted. Third-party executables and libraries must retain their upstream identity and must not be independently re-signed as Luma code.

Signing credentials must be kept in the provider's secure service and approved CI secrets. Never place credentials, private keys, certificate passwords or personal identity documents in this public repository.

## Privacy and verification

Luma performs conversions locally and does not implement remote document upload or analytics. See the [privacy policy](PRIVACY.md).

For each signed release, verify the expected publisher and certificate chain, timestamp the signature, and generate the SHA-256 checksum after signing. Keep existing unsigned release assets unchanged. See [Windows signing and release integrity](CODE_SIGNING.md).

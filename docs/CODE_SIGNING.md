# Windows code signing and release integrity

## Current release: unsigned

On **28 November 2026**, Windows Authenticode verification reported **NotSigned** for Luma-Circle-1.4.0.exe. No usable, unexpired code-signing certificate with a private key was available in the current user's certificate store. No certificate has been fabricated or added to a trusted-root store.

The current release is not claimed to be Microsoft-certified, independently audited or digitally signed by a verified publisher. The MIT license grants code-use rights; it is not a security certificate.

## Verify a download

Download the executable and its .sha256 companion from the same [GitHub release](https://github.com/aymenki/luma-circle/releases/tag/v1.4.0).

```powershell
$actual = (Get-FileHash .\Luma-Circle-1.4.0.exe -Algorithm SHA256).Hash.ToLower()
$expected = ((Get-Content .\Luma-Circle-1.4.0.exe.sha256).Trim() -split '\s+')[0]
if ($actual -ne $expected) { throw 'Checksum mismatch' }
Get-AuthenticodeSignature .\Luma-Circle-1.4.0.exe |
  Select-Object Status, StatusMessage
```

The expected Authenticode status for this release is **NotSigned**. A matching SHA-256 digest confirms matching bytes, not publisher identity or software safety. The published filename, size, SHA-256 and signature status are recorded in [release-integrity.json](release-integrity.json).

## Prepare a future signed release

1. Obtain a trusted code-signing certificate or enroll in a signing service for which the publisher is eligible. Complete the provider's identity verification. No purchase or enrollment is performed by this project.
2. Keep the signing key in the provider's supported hardware, managed service or certificate store. Never commit private keys, PFX/P12 files, certificate passwords or signing-service credentials.
3. Configure the packager to sign the embedded app executables during packaging, then sign the final portable launcher. Signing only the outer launcher does not sign the binaries inside it. Follow the provider's supported procedure. For one executable and a certificate in the current user's certificate store, the Windows SDK SignTool pattern is:

   ```powershell
   signtool sign /fd SHA256 /sha1 "CERTIFICATE_THUMBPRINT" `
     /tr "YOUR_PROVIDER_RFC3161_TIMESTAMP_URL" /td SHA256 `
     ".\release\Luma-Circle-1.4.0.exe"
   signtool verify /pa /v ".\release\Luma-Circle-1.4.0.exe"
   Get-AuthenticodeSignature ".\release\Luma-Circle-1.4.0.exe" |
     Format-List Status, SignerCertificate, TimeStamperCertificate
   ```

   Replace the placeholders with values from the actual signing provider. Hardware and managed signing services can require different arguments or tools. The existing build edits executable resources for the custom icon, with signing explicitly disabled (signExecutable: false); this example signs the final artifact after packaging.

4. Verify the expected publisher and certificate chain, then generate a new checksum **after signing**. Publish the signed build as a new release, together with updated signing and integrity information. Do not silently replace the unsigned v1.4.0 artifact.

Signing does not guarantee immediate SmartScreen reputation or the absence of warnings. A self-signed development certificate is not a substitute for trusted public distribution.

## Official references

- [Microsoft: code-signing options for Windows apps](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/code-signing-options)
- [Microsoft: SignTool reference](https://learn.microsoft.com/en-us/windows/win32/seccrypto/signtool)
- [Microsoft: signing for Smart App Control](https://learn.microsoft.com/en-us/windows/apps/develop/smart-app-control/code-signing-for-smart-app-control)
- [electron-builder v26: Windows signing configuration](https://www.electron.build/v26/docs/features/code-signing/code-signing-win/)

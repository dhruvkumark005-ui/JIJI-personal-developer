# Security Policy

## Scope

This repository is a public static portfolio and Tauri desktop wrapper. It includes a browser-side encryption utility, a configurable contact-provider integration, and a Windows packaging pipeline.

## Supported versions

Security fixes are applied to the latest version on `main`. Published Windows packages are listed on the [official GitHub Releases page](https://github.com/dhruvkumark005-ui/JIJI-personal-developer/releases). A release binary may lag behind `main` until its matching tagged Windows build completes.

## Reporting a vulnerability

Do not publish exploitable details in a public issue. Use GitHub's private vulnerability reporting feature for this repository. If private reporting is unavailable, contact the owner through the public GitHub profile and request a private disclosure channel. Include the affected commit or release, impact, reproduction steps, and a proposed mitigation where possible.

## Security design notes

- No API key, token, private contact detail, passphrase, or plaintext dossier is intended to be stored in this repository.
- `NEXT_PUBLIC_*` values are public build-time configuration. Never put secrets in them.
- The encryption utility uses Web Crypto AES-256-GCM with a 128-bit authentication tag and PBKDF2-HMAC-SHA-256-derived keys. Each encryption uses a fresh 16-byte salt and 12-byte IV. Encrypted files are validated before decryption.
- The encryption feature has automated round-trip, wrong-passphrase, malformed-envelope, tampering, random-salt/IV, and oversized-input tests. Those tests do not constitute a formal cryptographic audit.
- The contact form is disabled unless an HTTPS provider endpoint is configured. The provider, not this static frontend, must enforce server-side validation, rate limits, spam detection, retention limits, and secure delivery.
- Vercel response headers are configured in `vercel.json`; Cloudflare Pages can use `public/_headers`. GitHub Pages does not support arbitrary response-header configuration. Hosting providers must be checked independently.
- Tauri uses a separate development CSP that permits `unsafe-eval` only for the local React/Next.js development server. The bundled production CSP does not include `unsafe-eval`.
- The Tauri capability is intentionally limited to the core default permission set. Do not add shell, filesystem, or network permissions without a concrete requirement and review.
- The Windows WebView2 bootstrapper downloads the runtime when needed. A completely offline installer would require bundling the WebView2 offline installer and would significantly increase package size.
- Windows release executables are currently unsigned. SmartScreen may report an unknown publisher. SHA-256 checksums help detect file corruption or mismatch, but they are not a digital signature and do not prove publisher identity. Download only from the official GitHub Releases page and compare the downloaded file against `SHA256SUMS.txt`.

## Threat model and limitations

Client-side encryption protects the exported ciphertext when the host application is trusted and the passphrase remains secret. It does not protect plaintext displayed on a compromised device, from malicious extensions, keyloggers, screen capture, injected scripts, compromised hosting, or a malicious future update. The application has not been independently penetration-tested or cryptographically audited. Do not use it as a regulated document vault or enterprise secrets manager without independent review.

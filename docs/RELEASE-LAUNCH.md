# JIJI Personal Developer — release operations

This repository publishes one installable desktop product: **JIJI Personal Developer**. The website and Windows app are two delivery targets for the same portfolio. Do not present unrelated tools as installable downloads from this site.

## Current release state

- The `v1.0.0` Windows x64 release is published with MSI, NSIS setup, portable executable, and SHA-256 checksums.
- The source is prepared as `1.0.1` in `package.json`, `package-lock.json`, `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock`, and `src-tauri/tauri.conf.json`.
- The `v1.0.1` installer is not published until the Windows Desktop Release workflow succeeds from `main` and the resulting assets appear on GitHub Releases.

## Repository About description

```text
A cinematic developer portfolio with a privacy-first workspace, interactive WebGL, and a native Windows desktop app.
```

## GitHub topics

```text
portfolio, developer-portfolio, nextjs, typescript, threejs, webgl, react-three-fiber, gsap, tailwindcss, web-crypto, aes-gcm, tauri, windows-app, creative-technology, github-actions
```

## Publish v1.0.1

1. Merge the prepared source changes into `main` after required CI and both CodeQL languages pass.
2. Open **Actions → Windows Desktop Release → Run workflow**.
3. Select `main` and enter `v1.0.1` in the `release_tag` input.
4. Run the workflow. It audits dependencies and application source, performs the Three.js Clock guard, strict TypeScript, ESLint, cryptography tests, the production build, then packages Windows MSI, NSIS setup, and portable executables.
5. Announce v1.0.1 only after the run succeeds and the GitHub Release contains all three binaries and `SHA256SUMS.txt`.

The release should not be described as installable from the refreshed source until step 5 is complete. Windows binaries are currently unsigned; disclose the unknown-publisher SmartScreen prompt. A checksum is not a code signature.

## Official download

```text
https://github.com/dhruvkumark005-ui/JIJI-personal-developer/releases/latest
```

For user-facing Windows setup instructions, see [INSTALL-WINDOWS.md](../INSTALL-WINDOWS.md).

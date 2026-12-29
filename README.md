<div align="center">
  <img src="./public/preview.svg" alt="JIJI Personal Developer — cinematic portfolio cover" width="100%" />
  <h1>JIJI Personal Developer</h1>
  <p><strong>A cinematic developer portfolio and local-first privacy workspace — designed for static web deployment and native Windows desktop packaging.</strong></p>
  <p>
    <a href="https://github.com/dhruvkumark005-ui/JIJI-personal-developer/releases"><img alt="GitHub releases" src="https://img.shields.io/github/v/release/dhruvkumark005-ui/jiji-personal-developer?display_name=tag&label=latest%20release" /></a>
    <a href="https://github.com/dhruvkumark005-ui/JIJI-personal-developer/actions/workflows/ci.yml"><img alt="CI build status" src="https://img.shields.io/github/actions/workflow/status/dhruvkumark005-ui/jiji-personal-developer/ci.yml?branch=main&label=CI" /></a>
    <a href="https://github.com/dhruvkumark005-ui/JIJI-personal-developer/actions/workflows/release-windows.yml"><img alt="Windows installer workflow" src="https://img.shields.io/badge/Windows%2010%2F11-build%20pipeline-137c73" /></a>
    <img alt="TypeScript strict" src="https://img.shields.io/badge/TypeScript-strict-3178c6" />
    <img alt="Three.js" src="https://img.shields.io/badge/3D-Three.js-black" />
    <img alt="AES 256 GCM" src="https://img.shields.io/badge/Crypto-AES--256--GCM-168b80" />
    <a href="./LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-green" /></a>
  </p>
  <p>
    <a href="https://github.com/dhruvkumark005-ui/JIJI-personal-developer/releases/latest"><strong>Download JIJI for Windows →</strong></a>
    &nbsp; · &nbsp;
    <a href="https://dhruvkumark005-ui.github.io/JIJI-personal-developer/">Live web demo</a>
    &nbsp; · &nbsp;
    <a href="https://github.com/dhruvkumark005-ui/JIJI-personal-developer">Source code</a>
  </p>
</div>

> **Distribution state:** the web experience is live, and the official Releases page contains a Windows x64 MSI, NSIS setup executable, portable executable, and SHA-256 checksum file for v1.0.0. The current source is prepared as v1.0.1; the earlier v1.0.0 binaries do not include changes merged after their tag. Publish v1.0.1 only after the updated source passes CI and its matching Windows release workflow succeeds. The current v1.0.0 binaries are unsigned; the refreshed Windows release pipeline now requires SignPath Authenticode signing and signature verification before it can publish v1.0.1.

## Why this repository is different

This is an engineering portfolio, not a static résumé template. It makes the implementation inspectable and keeps claims tied to evidence.

- **Cinematic WebGL hero:** a procedural GLSL sculpture rendered through Three.js and React Three Fiber, with bounded device pixel ratio, cursor parallax, Lenis scroll-velocity response, ambient/microphone-reactive lighting, and a non-WebGL fallback.
- **Evidence-led skills matrix:** filters by applied versus exploring work, engineering domain, and business outcome. It deliberately avoids unverified “expert” ratings.
- **Interactive project case study:** architecture notes, technology choices, release state, and measured-outcome policy. Metrics are not invented.
- **Local encrypted workspace:** Web Crypto API AES-256-GCM with PBKDF2-SHA-256, unique random salt and IV, authenticated decryption, and tests for wrong passwords and tampering.
- **Native Windows distribution:** Tauri v2 builds an MSI, an NSIS setup installer, and a standalone portable executable on a Windows GitHub Actions runner.
- **Release discipline:** strict TypeScript, ESLint, crypto unit tests, static production build, security headers on supported hosts, and documented limitations.

## System architecture

```mermaid
flowchart TD
  A[Next.js App Router / TypeScript] --> B[Accessible React UI]
  B --> C[Three.js / React Three Fiber]
  B --> D[Skills, project and timeline data]
  B --> E[Web Crypto API]
  E --> F[PBKDF2-SHA-256 key derivation]
  F --> G[AES-256-GCM encryption / authentication]
  G --> H[Encrypted JSON envelope]
  H --> I[Local file download / local file decryption]
  A --> J[Static export: out/]
  J --> K[Vercel / GitHub Pages]
  J --> L[Tauri v2 WebView]
  L --> M[Windows MSI + NSIS Setup.exe + portable EXE]
  N[GitHub Actions] --> O[Typecheck / lint / crypto tests / build]
  O --> P[Windows release pipeline]
```

### Deployment and security boundaries

- The app is exported as static files. It does **not** run a portfolio-owned server or database.
- GitHub Pages can host the static export, but it does not provide configurable response headers. Vercel uses `vercel.json`; Cloudflare Pages can use `public/_headers`. Do not assume a static host enforces the same headers everywhere.
- The contact form is intentionally inactive until `NEXT_PUBLIC_CONTACT_ENDPOINT` is configured with an HTTPS form provider. A client-side honeypot is only a minor anti-spam layer; the provider must enforce server-side abuse controls.
- The encrypted dossier is not bundled. The owner must create and distribute an encrypted JSON file separately. No private phone number, email, résumé, passphrase, or personal reference is committed to this public repository.
- “Local-only” means the encryption and decryption operations run in the current browser or desktop WebView. It does not protect data from a compromised device, malicious browser extensions, or altered client code.
- Closing the dossier drawer drops the file, passphrase, and plaintext references from its React component state and invalidates pending asynchronous reads/decryptions. Browsers do not guarantee physical zeroization of JavaScript strings, and clipboard contents are outside the app's control.
- The repository uses React Three Fiber 9.8.2. Its v9 store creates a Three.js `Clock` internally when a Canvas mounts, which can emit the r183+ deprecation warning even though application source does not instantiate a Clock. The app's `useFrame` callback uses the `delta` supplied by R3F. This is an upstream dependency warning, not an application exception. Do not monkey-patch Three.js or edit `node_modules`; upgrade only when a stable, compatible R3F release adopts the Timer/RAF timing API. See the [R3F tracking issue](https://github.com/pmndrs/react-three-fiber/issues/3741) and [v10 migration notes](https://r3f.docs.pmnd.rs/next/migration/v10).
- The repository's `public/_headers` file is a Cloudflare Pages header configuration; GitHub Pages does not apply it as an HTTP response-header policy. Deploy behind a host that supports custom response headers to enforce the configured CSP and related browser protections.

## Quick start

### Requirements

- Node.js 22 or newer.
- npm.
- For Windows desktop development: Rust stable, Microsoft C++ Build Tools with **Desktop development with C++**, and the WebView2 runtime. Windows 10 version 1803 and later / Windows 11 generally include WebView2; see the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/).

```bash
git clone https://github.com/dhruvkumark005-ui/JIJI-personal-developer.git
cd jiji-personal-developer
npm install
npm run dev
```

Open `http://localhost:3000`.

### Verify before shipping

```bash
npm run verify
```

`npm run verify` runs the security preflight, the application-source Three.js clock regression check, strict TypeScript check, ESLint, crypto unit tests, and production build. `npm run check:three-clock` scans only `src/`; it deliberately does not inspect or patch library internals in `node_modules/`. `npm run build` produces the static site in `out/`. The same output is consumed by Tauri.

### Configure the contact form

Create a form with a provider that supports HTTPS submissions and server-side spam controls. Copy `.env.example` to `.env.local`, then set its public form endpoint:

```dotenv
NEXT_PUBLIC_CONTACT_ENDPOINT=https://formspree.io/f/your-form-id
NEXT_PUBLIC_CONTACT_EMAIL=
NEXT_PUBLIC_SITE_URL=https://your-domain.example
```

The endpoint is public configuration, not a secret. Never place a provider secret, access token, or private API key in a `NEXT_PUBLIC_*` variable. Restart the development server after changing environment variables. For GitHub Pages, enable **Settings → Pages → Build and deployment → GitHub Actions** after the workflow is on `main`.

### Create an encrypted recruiter dossier

1. Open **Privacy → Encryption Studio**.
2. Paste the résumé/contact data you intentionally want to share.
3. Use a unique passphrase of at least 12 characters (a longer random passphrase is preferable).
4. Select **Encrypt & download**. The JSON envelope is downloaded; the passphrase is not stored.
5. Send the encrypted file and passphrase through separate channels. Do not commit either the plaintext or the passphrase to this repository.

To unlock a dossier, select **Unlock encrypted dossier**, load the encrypted `.json` file, and enter the passphrase. Decryption occurs locally.

## Install the Windows desktop app

See [INSTALL-WINDOWS.md](./INSTALL-WINDOWS.md) for the official download, recommended installer, checksum verification, WebView2 requirements, and Windows security notice. This app is a desktop edition of the portfolio, not a code editor or general-purpose IDE.

### Run the desktop app from source

```powershell
npm install
npm run desktop:dev
```

Build local Windows installers:

```powershell
npm run desktop:build
```

Tauri emits an MSI package and an NSIS `-setup.exe` under `src-tauri/target/release/bundle/`. The release workflow also builds and publishes the standalone `jiji-personal-developer.exe` as a portable executable. The portable executable still relies on the machine's WebView2 runtime; use the MSI or NSIS installer when you want the bundled bootstrapper check. The WebView2 `embedBootstrapper` option embeds the small bootstrapper in the installer. Windows 10 version 1803 and later and Windows 11 normally include the WebView2 runtime; if the runtime is absent, the bootstrapper may need an internet connection to install it. The installer does not require Node.js or Python.

## Repository layout

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/       # Bug and feature request forms
│   └── workflows/            # CI, GitHub Pages, Windows release
├── public/                   # Static assets and host-level headers
├── src/
│   ├── app/                  # Next.js App Router, metadata and styles
│   ├── components/           # Portfolio UI, WebGL, vault and contact UI
│   └── lib/
│       ├── crypto/            # AES-GCM envelope and key derivation
│       └── validation/        # Zod contact contract
├── src-tauri/
│   ├── capabilities/         # Minimal desktop permissions
│   └── src/                  # Rust Tauri entry point
├── tests/                    # Cryptography unit tests
├── .env.example
├── next.config.ts
├── vercel.json
└── README.md
```

## Publish the next Windows release

The current source version is `1.0.1` in `package.json`, `package-lock.json`, `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock`, and `src-tauri/tauri.conf.json`. The already-published v1.0.0 binaries are valid artifacts, but they predate the latest source changes. To build an installer from this updated source:

1. Merge the prepared changes into `main` only after CI and both CodeQL languages pass.
2. Open **Actions → Windows Desktop Release → Run workflow**.
3. Select branch `main` and enter `v1.0.1` in the `release_tag` field.
4. Run the workflow. It performs dependency and security audits, the Three.js source audit, strict TypeScript, ESLint, cryptography tests, a production build, and Windows packaging.
5. Announce v1.0.1 only after the run succeeds and the release page contains the MSI, NSIS setup executable, portable executable, and `SHA256SUMS.txt`.

Alternatively, from an up-to-date local `main` checkout, push the matching version tag:

```bash
git switch main
git pull --ff-only origin main
git tag v1.0.1
git push origin v1.0.1
```

Verify the downloaded executable against the checksum from the same official release. The Windows binaries are currently unsigned, so SmartScreen may show an unknown-publisher warning. A checksum detects file mismatch; it is not a publisher signature.
 
## Roadmap

### v1.0 — current build

- [x] Responsive portfolio shell and reduced-motion mode
- [x] Procedural Three.js shader hero with fallback
- [x] Skills matrix with evidence and outcome filters
- [x] Project architecture drawer and honest metric policy
- [x] Local AES-256-GCM encryption studio and encrypted dossier loader
- [x] Validated, configurable HTTPS contact form
- [x] Tauri v2 Windows MSI / NSIS setup / standalone portable executable pipeline configuration
- [x] CI and Windows release workflow definitions
- [x] First successful CI run on the public repository
- [x] First successful GitHub Pages deployment
- [x] First verified Windows release and published install artifacts (v1.0.0)
- [ ] Publish the refreshed v1.0.1 desktop package from the current source
- [ ] Real résumé, education and project details supplied by the owner
- [ ] Measured WebGL frame-time and accessibility audit reports

### v2 — planned, not implemented

- [ ] WebGL performance telemetry and a reproducible benchmark page
- [ ] Public project import with GitHub API caching and graceful rate-limit handling
- [ ] Optional passkey-based dossier access after a separate security review
- [ ] Signed Windows installers and verified publisher identity
- [ ] Independent accessibility and application-security review

## Security and signing

- [Code signing policy](./docs/CODE_SIGNING.md) — current status, maintainer roles, SignPath onboarding, and release verification.
- [Privacy notice](./PRIVACY.md) — hosting, contact, microphone, encryption, and desktop runtime data boundaries.

Windows v1.0.0 installers are unsigned. The next Windows release workflow will stop unless SignPath credentials are configured and the returned MSI, setup executable, and portable executable pass Authenticode publisher and timestamp checks. Do not describe a release as signed before those checks have succeeded.

## Governance

- [Security policy](./SECURITY.md)
- [Contributing guide](./CONTRIBUTING.md)
- [MIT License](./LICENSE)
- [Changelog](./CHANGELOG.md)
- [Release launch metadata and GitHub topics](./docs/RELEASE-LAUNCH.md)

This repository is a public engineering demonstration. Security-sensitive deployments should receive independent code and threat-model review before being used for confidential business data.

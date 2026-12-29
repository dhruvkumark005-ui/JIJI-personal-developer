# Install JIJI Personal Developer on Windows

JIJI Personal Developer is the Windows desktop edition of the public developer portfolio. It contains the portfolio experience and the local-first encryption workspace. It is not a code editor, IDE, operating-system utility, or developer-tool bundle.

## 1. Download from the official source

Open the [JIJI Personal Developer releases page](https://github.com/dhruvkumark005-ui/JIJI-personal-developer/releases/latest). Download only files attached to a release in this repository.

For most Windows 10/11 x64 PCs, use:

```text
JIJI-Personal-Developer-windows-x64-setup.exe
```

Other release assets:

- `JIJI-Personal-Developer-windows-x64.msi` — Windows Installer package, useful for managed deployment.
- `JIJI-Personal-Developer-windows-x64-portable.exe` — portable executable; it does not create installer-managed Start Menu shortcuts and requires the WebView2 Runtime to be installed.
- `SHA256SUMS.txt` — SHA-256 digests for the release binaries.

This release is for Windows x64. It is not a macOS, Linux, or Windows ARM64 build.

## 2. Verify the download

Download `SHA256SUMS.txt` from the same release as the installer. In PowerShell, run these commands from the folder containing both files:

```powershell
(Get-FileHash .\JIJI-Personal-Developer-windows-x64-setup.exe -Algorithm SHA256).Hash.ToLowerInvariant()
Select-String -Path .\SHA256SUMS.txt -Pattern 'JIJI-Personal-Developer-windows-x64-setup.exe'
```

Compare the full 64-character hash printed by PowerShell with the matching entry in `SHA256SUMS.txt`. They must match exactly. A checksum can detect a corrupted or mismatched download. It is not a digital signature and does not prove the publisher's identity.

## 3. Install

1. Confirm that the file came from the official repository release and that its checksum matches.
2. Run `JIJI-Personal-Developer-windows-x64-setup.exe`.
3. Follow the installer prompts.
4. Launch **JIJI Personal Developer** from the Windows Start menu.

The installer embeds the small Microsoft Edge WebView2 bootstrapper. If the WebView2 Runtime is missing, the bootstrapper downloads and installs it. An internet connection is required for that step; this is not a fully offline WebView2 installer.

## Windows security notice

The current Windows binaries are not code-signed. Windows SmartScreen may display an unknown-publisher warning. This is expected for an unsigned application, but do not bypass warnings for a file from an unknown source. Verify the official release URL and SHA-256 checksum before deciding whether to run it.

A trusted publisher identity requires a separately obtained code-signing certificate and a signed release pipeline. Neither is currently configured. The published checksum is not a replacement for code signing.

## What the desktop app does

- Opens the JIJI Personal Developer portfolio in a native Tauri desktop window.
- Renders the WebGL experience where supported and uses a fallback when WebGL is unavailable.
- Offers local AES-256-GCM encryption and decryption for optional dossier files in the current app session.
- Does not provide a JIJI-hosted user account, cloud storage, backend database, or remote secret vault.
- Does not install Repo Quality Kit or any other separate developer tool.

The encryption workspace is an engineering demonstration, not an independently audited password manager or regulated secrets vault. Do not use it for high-value or regulated secrets without a separate security review.

## Troubleshooting

- **WebView2 is missing:** connect to the internet and run the setup installer so the bootstrapper can install the runtime.
- **The portable executable does not open:** install the Microsoft Edge WebView2 Runtime, or use the NSIS setup installer.
- **SmartScreen shows an unknown publisher:** the application is unsigned. Re-check the official release source and checksum; do not treat a matching checksum as a publisher signature.
- **Installation fails:** report the Windows version, device architecture, release tag, and exact error in the repository's Issues. Do not attach private dossier files, passphrases, or personal documents.

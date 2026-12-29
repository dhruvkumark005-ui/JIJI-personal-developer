# GitHub release launch metadata

Use this metadata after the repository has been created as `dhruvkumark005-ui/jiji-personal-developer`.

## Repository About description

```text
A privacy-first developer portfolio with interactive WebGL, evidence-led skills, local AES-GCM tools, and a native Windows desktop build.
```

## GitHub topics

```text
portfolio, developer-portfolio, nextjs, typescript, threejs, webgl, react-three-fiber, gsap, tailwindcss, web-crypto, aes-gcm, tauri, windows-app, creative-technology, github-actions
```

## First public release commands

Run only after the first push is merged to `main`, the CI workflow is green, and the owner has reviewed the public profile content.

```bash
git add .
git commit -m "feat: release v1.0.0 cinematic portfolio & windows installer"
git tag v1.0.0
git push origin main --tags
```

A tag starts the Windows release workflow. The public release is not complete until the workflow succeeds and the MSI, NSIS setup executable, portable executable, and checksum file appear on the GitHub Releases page.

# Contributing

Thanks for considering a contribution.

## Development setup

1. Use Node.js 22 or newer and npm.
2. Clone the repository and run `npm install`.
3. Copy `.env.example` to `.env.local` only when local contact testing is required.
4. Run `npm run dev` for the web application.

## Required checks

Before opening a pull request, run:

```bash
npm run security:scan
npm run typecheck
npm run lint
npm run test:run
npm run build
```

For desktop changes on Windows, also run `npm run desktop:build` and `npm run desktop:portable`; verify the MSI, NSIS setup installer, and standalone executable outputs.

## Pull requests

- Keep changes focused and explain the user or security problem they solve.
- Add or update tests for behavior changes, especially cryptographic handling.
- Do not add real secrets, private contact information, résumés, or sample dossiers.
- Do not add fake project metrics or proficiency claims.
- Keep reduced-motion behavior, keyboard access, and the non-WebGL fallback intact.
- Describe any manual checks that cannot be automated.

## Security-sensitive changes

Do not change cipher algorithms, key derivation parameters, serialization, or Tauri permissions casually. Explain the threat-model impact and include tests. Use private vulnerability reporting for undisclosed vulnerabilities.

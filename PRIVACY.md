# Privacy notice

Last updated: December 30, 2026

JIJI Personal Developer is a static portfolio website and a Tauri Windows desktop wrapper. It does not operate a user-account service, application database, or cloud vault.

## Hosting and network requests

- The public website is hosted by GitHub Pages. GitHub may process ordinary hosting and security telemetry such as request metadata under its own privacy policies.
- The application source does not require visitors to register, sign in, or provide an API key.
- Links to GitHub open GitHub in the visitor's browser.
- The optional contact form is rendered only when the owner configures an HTTPS contact-provider endpoint. When a visitor submits it, the name, email address, and message are sent to that configured provider. The provider's own privacy, retention, and security terms apply.
- If no HTTPS contact endpoint is configured, the page does not collect a message and provides the public GitHub profile as the contact route.

## Microphone-reactive visual

The visitor must explicitly enable microphone-reactive lighting and grant browser/WebView permission. Audio samples are analysed locally to derive a visual intensity value. The application does not record, save, or upload microphone audio. The media stream is stopped when the feature is disabled or the component is cleaned up.

## Encryption workspace and dossier

- Encryption and decryption use the device's Web Crypto API.
- Plaintext, passphrases, selected encrypted files, and decrypted output are processed in the current browser or desktop session.
- The application does not automatically upload dossier contents or encryption material to a JIJI server.
- Downloading or sharing an encrypted file is an action initiated by the user.
- Clipboard copy is initiated by the user and is governed by the operating system and other applications.
- JavaScript runtime memory is managed by the browser/WebView; the application cannot guarantee physical zeroization of string values.

This feature is an engineering demonstration, not an independently audited password manager or secrets vault. Do not use it to process regulated or high-value secrets without independent review.

## Windows desktop runtime

The Windows installer includes the small Microsoft Edge WebView2 bootstrapper. If the runtime is absent, the bootstrapper may download it from Microsoft. Microsoft and the network provider may process the corresponding installation request.

## Data minimization

Do not enter passwords, authentication tokens, identity documents, private contact data, or sensitive financial information into public forms or public issue reports. Do not commit private dossier files, passphrases, or plaintext personal documents to the repository.

## Contact

For privacy or security questions, use the public repository's private vulnerability reporting mechanism where appropriate. Do not include private documents or credentials in a public issue.

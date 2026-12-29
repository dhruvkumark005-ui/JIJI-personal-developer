# Code signing policy

## Current status

**Windows release signing is not active yet.** The published v1.0.0 packages are unsigned. The project is preparing an application to the SignPath Foundation's free open-source signing program; this is not an approval or a claim that any binary has been signed.

No signing secret or private key is stored in this repository. The proposed process uses SignPath's hosted signing service and a GitHub Actions workflow tied to this repository.

## Project and release controls

- Source repository: https://github.com/dhruvkumark005-ui/JIJI-personal-developer
- License: MIT.
- Release artifacts: Windows x64 NSIS setup executable, portable executable, and MSI.
- Build source: GitHub Actions on a GitHub-hosted Windows runner.
- Signing request: only release builds created by the Windows Desktop Release workflow.
- Approval: every production signing request must be manually approved in SignPath by the project approver.
- Verification: the workflow checks Authenticode status, publisher identity, and timestamp on all three returned artifacts before calculating SHA-256 checksums and publishing the release.
- Failure behavior: if SignPath is not configured, a signature is rejected, an artifact is missing, or verification fails, the workflow stops and does not publish an unsigned Windows release.

## Maintainer roles

This is currently a single-maintainer repository.

- **Authors:** [dhruvkumark005-ui](https://github.com/dhruvkumark005-ui) — may commit and maintain project source and release workflows.
- **Reviewers:** [dhruvkumark005-ui](https://github.com/dhruvkumark005-ui) — reviews all pull requests from non-committers before merge.
- **Approvers:** [dhruvkumark005-ui](https://github.com/dhruvkumark005-ui) — approves or rejects each production signing request after reviewing the exact release tag, commit, and artifacts.

All maintainers must enable multi-factor authentication on GitHub and SignPath before using the signing service. The repository owner must verify that this requirement is satisfied before submitting a SignPath application.

## SignPath onboarding checklist

The following steps require acceptance into the SignPath Foundation program and cannot be completed from this repository alone:

1. Apply at https://signpath.org/apply and provide this repository and this policy.
2. After acceptance, create/link the SignPath project to the GitHub repository and configure the GitHub.com trusted build system.
3. Install the SignPath GitHub App and grant it access to this repository.
4. Create the production signing policy with manual approval required.
5. Create the artifact configuration using [windows-release.xml](../.signpath/windows-release.xml), with slug `windows-release`.
6. Create a CI user with permission to submit signing requests and generate its API token.
7. In GitHub **Settings → Secrets and variables → Actions**, configure:
   - Secret `SIGNPATH_API_TOKEN`
   - Variable `SIGNPATH_ORGANIZATION_ID`
   - Variable `SIGNPATH_PROJECT_SLUG`
   - Variable `SIGNPATH_SIGNING_POLICY_SLUG`
8. Run the Windows Desktop Release workflow and approve its request in SignPath. Confirm the published files have a valid Authenticode signature before announcing the signed release.

The workflow intentionally refuses to publish a Windows release unless the required SignPath configuration exists and all signatures pass verification.

## Publisher statement

Only after SignPath Foundation accepts the project, provisions its certificate, and the first signed release has passed verification, add the following exact statement to the homepage and download page:

> Free code signing provided by SignPath.io, certificate by SignPath Foundation.

Do not display that statement before approval or imply that the existing v1.0.0 downloads are signed.

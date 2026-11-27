# Security & Operations Runbook

## Console-only steps (not performed by automated remediation)

- **CI activation (BATCH-01):** `.github/workflows/ci.yml` is authored and
  syntax-validated, but it cannot execute until the repository is pushed to
  GitHub. The first green CI run requires a maintainer to commit and push the
  working tree (remediation runs do not commit). Once pushed, the workflow runs
  `npm ci` → `npm run lint` → `npm test` → `npm run build` on every push to
  `main` and on pull requests.

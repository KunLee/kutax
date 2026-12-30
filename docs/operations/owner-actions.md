# Owner actions that code cannot finish

These items need a person with access to the live accounts. Nothing in this note changes DNS, cloud consoles or secrets.

## Backups and restore

1. **Verify Supabase backups.** Confirm the production project is on a plan with daily backups, check the latest successful backup in the Supabase console, and note whether point-in-time recovery is enabled.
2. **Encrypted backup of R2 originals.** Copy the private Cloudflare R2 bucket (receipt originals and tax-pack files) to encrypted storage that is not the live bucket. Record the date and where the copy lives.
3. **Encrypted backup of `kutax-keys-certificate`.** Export the Secret Manager secret that encrypts KuTax data-protection keys, store it offline or in a separate encrypted vault, and confirm the matching password secret is stored with it. Losing this certificate signs everyone out and makes the saved AI provider key unreadable.
4. **Cloud restore drill.** Restore a recent Supabase backup and the R2 copy into an isolated project or bucket, start a non-production KuTax revision against them, and confirm sign-in plus a sample original download. Do this before relying on the backups.

## Email authentication

5. **Add a DMARC record for `kutax.com.au`.** Start with `p=none` and a reporting address, then tighten after you have reviewed reports. This is a DNS change and is not done by the application.

## Before charging or opening the product

6. **Check Tax Practitioners Board obligations** before charging for KuTax or presenting it as a tax-agent service.
7. **Add MFA, email verification, password reset and account deletion** before opening public registration. The current app has administrator-assisted reset, no MFA, no email verification, and deletion only for empty accounts.
8. **Review FY2026–27 tax rules** before tax season. Do not activate unchecked rule values. FY2026–27 figures need human review against ATO sources.

## Monitoring (optional until applied)

The repository contains Google Cloud Monitoring definitions in `infra/monitoring/`. Applying them needs `gcloud` access to `kutax-prod`. See that folder’s README. Notification email addresses stay out of Git.

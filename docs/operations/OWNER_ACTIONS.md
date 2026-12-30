# Owner actions that code cannot complete

These items need the owner. They are listed so they are not forgotten. This repository change does not carry them out.

1. **Verify Supabase backups.** Confirm daily backups (and point-in-time recovery if required) are on for the production project, and that a restore has been tried.
2. **Encrypted backup of R2 originals and `kutax-keys-certificate`, plus a cloud restore drill.** Copy receipt originals out of R2 and keep the data-protection certificate. Store both encrypted. Restore into an isolated project and confirm files and sign-in still work. Losing the certificate signs everyone out and makes the saved AI key unreadable.
3. **Add a DMARC record for `kutax.com.au`.** Start with `p=none` and a reporting address, then tighten after reviewing reports. Do not change DNS from this repository.
4. **Check Tax Practitioners Board obligations before charging.** Confirm whether operating or charging for KuTax needs registration or other TPB requirements.
5. **Before opening registration:** add MFA, email verification, password reset and account deletion. Production registration stays closed until then.
6. **Review FY 2026–27 tax rules before tax season.** Do not activate unchecked rule values. Calculation for a year needs human review against ATO sources.

Also still manual: fill in the draft Privacy Policy, Terms of Use and Contact pages (`[ABN]`, `[contact email]`, `[legal name]`, `[postal address]`), then publish them only after review. Apply the monitoring setup in [monitoring.md](monitoring.md). If Cloudflare challenges uptime checkers, allow those checkers in the Cloudflare console.

# Monitoring KuTax

This note is the setup for uptime and error alerts. It does not create cloud resources by itself, and it does not contain secrets.

Production is Cloud Run service `kutax` in `australia-southeast1`, reached at `https://kutax.com.au` through the Cloudflare Worker. `GET /api/health/ready` returns 200 only when PostgreSQL is reachable, migrations are applied and the private bucket answers.

## What to watch

| Signal | Why |
|---|---|
| HTTPS uptime check of `/api/health/ready` | The process can be up while the database, migrations or R2 bucket are not. |
| Cloud Run 5xx error rate | Unhandled failures on the public app. |
| Log line `Background job failed` | Receipt reading, tax-pack export or rule-pack drafting reached a terminal Failed state. The workers write that line at error severity. |

## Files

- `infra/monitoring/uptime-health-ready.json` — HTTPS check of `/api/health/ready`
- `infra/monitoring/alert-health-ready.json` — alert when that check fails
- `infra/monitoring/alert-error-rate.json` — alert when 5xx responses exceed 5% for five minutes
- `infra/monitoring/log-metric-failed-jobs.json` — log-based metric for terminal job failures
- `infra/monitoring/alert-failed-jobs.json` — alert on that metric
- `scripts/Setup-Monitoring.ps1` — creates the check, metric and policies with `gcloud`

Replace `PROJECT_ID`, `UPTIME_CHECK_ID` and `NOTIFICATION_CHANNEL` before applying a file by hand.

## Apply (owner)

1. In Google Cloud Monitoring, create a notification channel (email or similar). Copy its resource name: `projects/<project>/notificationChannels/<id>`.
2. Sign in with `gcloud auth login` on a machine that can administer project `kutax-prod` (or your project id).
3. Run:

```powershell
./scripts/Setup-Monitoring.ps1 -ProjectId kutax-prod -NotificationChannel projects/kutax-prod/notificationChannels/<id>
```

4. Open Monitoring → Uptime checks and confirm `https://kutax.com.au/api/health/ready` succeeds.

Cloudflare currently challenges some automated clients on `kutax.com.au`. If the check records 403, add an owner-only Cloudflare rule that allows Google Cloud uptime checkers, or point a second check at the Cloud Run URL with the origin-verify header stored in Secret Manager. Do not put that secret in Git. This repository change does not alter DNS, Cloudflare or Google Cloud.

The public site sends `X-Robots-Tag: noindex, nofollow`. Uptime checks are unaffected.

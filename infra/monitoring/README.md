# Uptime and error alerts

These files describe Google Cloud Monitoring for the production Cloud Run service. They contain no secrets. Applying them is an owner action: sign in with `gcloud`, then run `./infra/monitoring/apply.sh`.

## What is monitored

| Signal | Why |
|---|---|
| HTTPS uptime check of `/api/health/ready` | Database, migrations and private bucket access |
| Cloud Run 5xx error rate | The app or sidecar is failing requests |
| Log-based metric of failed background jobs | Receipt reading, tax-pack export and rule-pack workers log a warning when a job ends with an error |

The public site is behind Cloudflare. If a bot challenge blocks Google’s checkers, point the uptime check at the Cloud Run URL and add the origin-verify header from Secret Manager at apply time. Do not commit that header value.

## Apply

```bash
export PROJECT_ID=kutax-prod
export NOTIFICATION_EMAIL='[contact email]'   # not stored in Git
./infra/monitoring/apply.sh
```

The script creates a notification channel, an uptime check, a log-based metric and three alert policies if they are missing. It does not change Cloud Run, DNS or secrets.

## Alert intent

- Ready check fails for 5 minutes.
- 5xx responses stay above 5% for 10 minutes.
- Failed background-job warnings exceed 5 in 15 minutes.

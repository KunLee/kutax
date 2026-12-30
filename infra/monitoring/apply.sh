#!/usr/bin/env bash
# Creates Cloud Monitoring checks and alerts for KuTax. Requires gcloud auth; stores no secrets in Git.
set -euo pipefail

PROJECT_ID="${PROJECT_ID:-kutax-prod}"
HOST="${HOST:-kutax.com.au}"
NOTIFICATION_EMAIL="${NOTIFICATION_EMAIL:-}"
REGION="${REGION:-australia-southeast1}"
SERVICE="${SERVICE:-kutax}"

if [[ -z "$NOTIFICATION_EMAIL" || "$NOTIFICATION_EMAIL" == "[contact email]" ]]; then
  echo "Set NOTIFICATION_EMAIL to the address that should receive alerts." >&2
  exit 1
fi

gcloud config set project "$PROJECT_ID" >/dev/null

channel_id="$(gcloud alpha monitoring channels list --filter="displayName='KuTax owner email'" --format='value(name)' | head -n1 || true)"
if [[ -z "$channel_id" ]]; then
  channel_id="$(gcloud alpha monitoring channels create \
    --display-name='KuTax owner email' \
    --type=email \
    --channel-labels="email_address=${NOTIFICATION_EMAIL}" \
    --format='value(name)')"
fi

if ! gcloud monitoring uptime list-configs --format='value(displayName)' | grep -qx 'KuTax ready'; then
  gcloud monitoring uptime create 'KuTax ready' \
    --resource-type=uptime-url \
    --resource-labels="host=${HOST},project_id=${PROJECT_ID}" \
    --path='/api/health/ready' \
    --protocol=https \
    --period=5 \
    --timeout=10
fi

if ! gcloud logging metrics list --format='value(name)' | grep -qx 'kutax_failed_background_jobs'; then
  gcloud logging metrics create kutax_failed_background_jobs \
    --description='KuTax receipt, export or rule-pack job failures' \
    --log-filter='resource.type="cloud_run_revision" AND resource.labels.service_name="'"$SERVICE"'" AND (textPayload:"ended with" OR textPayload:"Rule pack draft" OR textPayload:"worker failed" OR textPayload:"could not reach its queue")'
fi

create_policy() {
  local display="$1"
  local file="$2"
  if gcloud alpha monitoring policies list --filter="displayName='${display}'" --format='value(name)' | grep -q .; then
    echo "Alert policy already exists: ${display}"
    return
  fi
  gcloud alpha monitoring policies create --policy-from-file="$file" --notification-channels="$channel_id"
}

ROOT="$(cd "$(dirname "$0")" && pwd)"
create_policy 'KuTax ready check failing' "$ROOT/alert-ready.json"
create_policy 'KuTax 5xx error rate' "$ROOT/alert-error-rate.json"
create_policy 'KuTax failed background jobs' "$ROOT/alert-failed-jobs.json"

echo "Monitoring setup finished for ${PROJECT_ID} (${HOST}, ${REGION})."

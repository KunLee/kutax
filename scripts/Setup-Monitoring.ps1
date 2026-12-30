# Creates Google Cloud Monitoring uptime and alert resources for KuTax.
# Does not store secrets. Pass the project, public host and an existing notification channel.
# Cloudflare bot protection can challenge unknown clients; if the uptime check fails with 403,
# allow Google's uptime checkers in the Cloudflare console (owner action; this script does not change DNS or Cloudflare).
[CmdletBinding()]
param(
    [Parameter(Mandatory)] [string] $ProjectId,
    [string] $HostName = 'kutax.com.au',
    [Parameter(Mandatory)] [string] $NotificationChannel,
    [string] $ServiceName = 'kutax'
)

$ErrorActionPreference = 'Stop'
$root = Join-Path $PSScriptRoot '../infra/monitoring'
function Read-Template([string] $Name) {
    (Get-Content -LiteralPath (Join-Path $root $Name) -Raw).
        Replace('PROJECT_ID', $ProjectId).
        Replace('kutax.com.au', $HostName).
        Replace('NOTIFICATION_CHANNEL', $NotificationChannel).
        Replace('"kutax"', "`"$ServiceName`"")
}

$uptimeFile = Join-Path ([IO.Path]::GetTempPath()) "kutax-uptime-$ProjectId.json"
Read-Template 'uptime-health-ready.json' | Set-Content -LiteralPath $uptimeFile -Encoding utf8
Write-Host "Creating uptime check for https://$HostName/api/health/ready"
$created = gcloud monitoring uptime create "KuTax /api/health/ready" --project $ProjectId --resource-type=uptime-url --resource-labels="host=$HostName,project_id=$ProjectId" --path=/api/health/ready --protocol=https --status-codes=200 --period=1 --timeout=10 --format=json | ConvertFrom-Json
$checkId = ($created.name -split '/')[-1]
if (-not $checkId) { throw 'The uptime check was created but its id could not be read. Create the alert from infra/monitoring/alert-health-ready.json by hand.' }

$metricFile = Join-Path ([IO.Path]::GetTempPath()) "kutax-failed-jobs-$ProjectId.json"
Read-Template 'log-metric-failed-jobs.json' | Set-Content -LiteralPath $metricFile -Encoding utf8
gcloud logging metrics create kutax_background_job_failed --project $ProjectId --config-from-file $metricFile 2>$null
if ($LASTEXITCODE -ne 0) {
    gcloud logging metrics update kutax_background_job_failed --project $ProjectId --config-from-file $metricFile
}

foreach ($pair in @(
        @{ File = 'alert-health-ready.json'; Replace = @{ UPTIME_CHECK_ID = $checkId } },
        @{ File = 'alert-error-rate.json'; Replace = @{} },
        @{ File = 'alert-failed-jobs.json'; Replace = @{} }
    )) {
    $body = Read-Template $pair.File
    foreach ($key in $pair.Replace.Keys) { $body = $body.Replace($key, $pair.Replace[$key]) }
    $policyFile = Join-Path ([IO.Path]::GetTempPath()) "kutax-$($pair.File)"
    $body | Set-Content -LiteralPath $policyFile -Encoding utf8
    gcloud monitoring policies create --project $ProjectId --policy-from-file $policyFile
}

Write-Host 'Monitoring resources submitted. Confirm the notification channel received a test incident, and that the uptime check is not blocked by Cloudflare.'

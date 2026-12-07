# Update the self-hosted site (Windows VPS) to the latest code on main.
# Run from PowerShell in the project folder:
#   cd C:\Users\Administrator\code\refnused
#   .\deploy.ps1
# Stops at the first failing step, so a broken build never replaces the running site.

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

function Step([string]$label, [scriptblock]$command) {
  Write-Host "`n==> $label" -ForegroundColor Cyan
  & $command
  if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed: $label (exit code $LASTEXITCODE). The running site was not changed." -ForegroundColor Red
    exit $LASTEXITCODE
  }
}

if (-not (Test-Path ".env.local")) {
  Write-Host "Missing .env.local in $PSScriptRoot. Copy .env.example and fill it in first." -ForegroundColor Red
  exit 1
}

Step "Get the latest code" { git pull --ff-only }
Step "Install packages" { npm ci }
Step "Update the database" { npm run db:migrate }
Step "Build the website and admin" { npm run build }

$running = pm2 jlist | ConvertFrom-Json
if ($running | Where-Object { $_.name -in @("website", "admin") }) {
  Step "Restart the apps" { pm2 reload ecosystem.config.cjs --update-env }
} else {
  Step "Start the apps" { pm2 start ecosystem.config.cjs }
}
Step "Save the app list for restarts" { pm2 save }

Write-Host "`nDone. Website on port 3000, admin on port 3001." -ForegroundColor Green
pm2 status

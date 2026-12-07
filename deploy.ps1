# Update the self-hosted site (Windows VPS) to the latest code on main.
# Run from PowerShell in the project folder:
#   cd C:\Users\Administrator\code\refnused
#   .\deploy.ps1
# or from the MSYS2/Git Bash shell:
#   cd /c/Users/Administrator/code/refnused && powershell -ExecutionPolicy Bypass -File deploy.ps1
# Windows locks files a running app uses, so the apps are stopped while packages
# install and the site builds (a few minutes offline). Stops at the first failing step.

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

$known = @(pm2 jlist | ConvertFrom-Json | Where-Object { $_.name -in @("website", "admin") })
if ($known.Count -gt 0) {
  Step "Stop the apps (Windows locks files they use)" { pm2 stop website admin }
}

Step "Install packages" { npm ci }
Step "Update the database" { npm run db:migrate }
Step "Build the website and admin" { npm run build }

if ($known.Count -gt 0) {
  Step "Start the apps" { pm2 restart ecosystem.config.cjs --update-env }
} else {
  Step "Start the apps" { pm2 start ecosystem.config.cjs }
}
Step "Save the app list for restarts" { pm2 save }

Write-Host "`nDone. Website on port 3000, admin on port 3001." -ForegroundColor Green
pm2 status

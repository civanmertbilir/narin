$ErrorActionPreference = 'Stop'

$backendScript = Join-Path $PSScriptRoot 'backend\run-backend.ps1'
$frontendScript = Join-Path $PSScriptRoot 'run-frontend.ps1'
$phoneScript = Join-Path $PSScriptRoot 'run-phone-access.ps1'

if (!(Test-Path $backendScript)) { throw "Backend script not found: $backendScript" }
if (!(Test-Path $frontendScript)) { throw "Frontend script not found: $frontendScript" }
if (!(Test-Path $phoneScript)) { throw "Phone access script not found: $phoneScript" }

Start-Process powershell.exe -ArgumentList @(
    '-NoExit',
    '-ExecutionPolicy', 'Bypass',
    '-File', $backendScript
)

Start-Sleep -Seconds 2

Write-Host "Backend is starting in a new terminal."
Write-Host "Starting frontend in current terminal..."
& $frontendScript

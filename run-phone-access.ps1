$ErrorActionPreference = 'Stop'

function Get-LocalIPv4 {
    $candidates = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
        Where-Object {
            $_.IPAddress -match '^(192\.168|10\.|172\.)' -and
            $_.IPAddress -ne '127.0.0.1' -and
            $_.PrefixOrigin -ne 'WellKnown'
        } |
        Sort-Object InterfaceMetric

    if ($candidates) {
        return $candidates[0].IPAddress
    }

    $fallback = (ipconfig | Select-String 'IPv4 Address').Line |
        ForEach-Object { ($_ -split ':')[-1].Trim() } |
        Where-Object { $_ -match '^(192\.168|10\.|172\.)' } |
        Select-Object -First 1

    if ($fallback) {
        return $fallback
    }

    throw 'Yerel IPv4 adresi bulunamadi.'
}

function Ensure-FirewallRule {
    param(
        [string]$DisplayName,
        [int]$Port
    )

    try {
        $existing = Get-NetFirewallRule -DisplayName $DisplayName -ErrorAction SilentlyContinue
        if (-not $existing) {
            New-NetFirewallRule -DisplayName $DisplayName `
                -Direction Inbound `
                -Action Allow `
                -Protocol TCP `
                -LocalPort $Port `
                -Profile Private | Out-Null
        }
        return $true
    } catch {
        Write-Warning "Firewall kuralı eklenemedi: $DisplayName"
        return $false
    }
}

$frontendScript = Join-Path $PSScriptRoot 'run-frontend.ps1'
$backendScript = Join-Path $PSScriptRoot 'backend\run-backend.ps1'

if (!(Test-Path $frontendScript)) { throw "Frontend script not found: $frontendScript" }
if (!(Test-Path $backendScript)) { throw "Backend script not found: $backendScript" }

$lanIp = Get-LocalIPv4

Ensure-FirewallRule -DisplayName 'P3 Coach Frontend 4173' -Port 4173 | Out-Null
Ensure-FirewallRule -DisplayName 'P3 Coach Backend 8080' -Port 8080 | Out-Null

Start-Process -FilePath 'powershell.exe' -ArgumentList @(
    '-NoExit',
    '-ExecutionPolicy', 'Bypass',
    '-File', $backendScript
) -WorkingDirectory (Split-Path $backendScript)

Start-Sleep -Seconds 2

Start-Process -FilePath 'powershell.exe' -ArgumentList @(
    '-NoExit',
    '-ExecutionPolicy', 'Bypass',
    '-File', $frontendScript
) -WorkingDirectory $PSScriptRoot

Write-Host ''
Write-Host 'iPhone erisimi hazir.' -ForegroundColor Green
Write-Host "Ayni Wi-Fi uzerinden su adresi ac: http://$lanIp:4173" -ForegroundColor Cyan
Write-Host "Backend API: http://$lanIp:8080/api" -ForegroundColor DarkCyan
Write-Host ''
Write-Host 'Not: iPhone ve bu bilgisayar ayni Wi-Fi aginda olmali.' -ForegroundColor Yellow

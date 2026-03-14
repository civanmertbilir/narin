$ErrorActionPreference = 'Stop'

$port = 4173
$bindAddress = '0.0.0.0'
$existingFrontend = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue |
    Select-Object -ExpandProperty OwningProcess -Unique
if ($existingFrontend) {
    $existingFrontend | ForEach-Object {
        try { Stop-Process -Id $_ -Force -ErrorAction Stop } catch {}
    }
    Start-Sleep -Seconds 1
}

$pythonCommand = Get-Command python -ErrorAction SilentlyContinue
if (!$pythonCommand) {
    $pythonCommand = Get-Command py -ErrorAction SilentlyContinue
}
if (!$pythonCommand) {
    throw "Python bulunamadı. Python 3 kurulu olmalı."
}

Push-Location $PSScriptRoot
try {
    Write-Host "Frontend server starting on http://localhost:$port"
    if ($pythonCommand.Name -eq 'py.exe' -or $pythonCommand.Name -eq 'py') {
        & $pythonCommand.Source -3 -m http.server $port --bind $bindAddress
    } else {
        & $pythonCommand.Source -m http.server $port --bind $bindAddress
    }
}
finally {
    Pop-Location
}

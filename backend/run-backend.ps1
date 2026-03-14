$ErrorActionPreference = 'Stop'

$backendPort = 8080
$existingBackend = Get-NetTCPConnection -LocalPort $backendPort -State Listen -ErrorAction SilentlyContinue |
    Select-Object -ExpandProperty OwningProcess -Unique
if ($existingBackend) {
    $existingBackend | ForEach-Object {
        try { Stop-Process -Id $_ -Force -ErrorAction Stop } catch {}
    }
    Start-Sleep -Seconds 1
}

function Resolve-JdkHome {
    $candidates = @(
        $env:JAVA_HOME,
        'C:\Users\ciwan\.local\jdk-17',
        'C:\Program Files\Eclipse Adoptium\jdk-17',
        'C:\Program Files\Java\jdk-17'
    ) | Where-Object { $_ -and $_.Trim() -ne '' } | Select-Object -Unique

    foreach ($candidate in $candidates) {
        $javaExe = Join-Path $candidate 'bin\java.exe'
        if (Test-Path $javaExe) {
            return $candidate
        }
    }

    throw "JDK 17+ not found. Set JAVA_HOME or install JDK 17."
}

$jdkHome = Resolve-JdkHome
$env:JAVA_HOME = $jdkHome
$env:Path = "$jdkHome\bin;$env:Path"
$env:OPENAI_API_KEY = if ($env:OPENAI_API_KEY) { $env:OPENAI_API_KEY } else { [Environment]::GetEnvironmentVariable('OPENAI_API_KEY', 'User') }
$env:GOOGLE_API_KEY = if ($env:GOOGLE_API_KEY) { $env:GOOGLE_API_KEY } else { [Environment]::GetEnvironmentVariable('GOOGLE_API_KEY', 'User') }

Write-Host "JAVA_HOME=$jdkHome"
& "$jdkHome\bin\java.exe" -version
Write-Host "OPENAI_API_KEY loaded: $([string]::IsNullOrWhiteSpace($env:OPENAI_API_KEY) -eq $false)"
Write-Host "GOOGLE_API_KEY loaded: $([string]::IsNullOrWhiteSpace($env:GOOGLE_API_KEY) -eq $false)"

Push-Location $PSScriptRoot
try {
    if (Test-Path (Join-Path $PSScriptRoot 'mvnw.cmd')) {
        & (Join-Path $PSScriptRoot 'mvnw.cmd') clean spring-boot:run
        exit $LASTEXITCODE
    }

    if (Get-Command mvn -ErrorAction SilentlyContinue) {
        mvn clean spring-boot:run
        exit $LASTEXITCODE
    }

    throw "Maven not found and mvnw.cmd is missing."
}
finally {
    Pop-Location
}

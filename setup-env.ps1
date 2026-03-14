$ErrorActionPreference = 'Stop'

$jdkHome = 'C:\Users\ciwan\.local\jdk-17'
$mavenHome = 'C:\Users\ciwan\.local\apache-maven-3.9.14'

if (!(Test-Path (Join-Path $jdkHome 'bin\java.exe'))) {
    throw "JDK not found at $jdkHome"
}
if (!(Test-Path (Join-Path $mavenHome 'bin\mvn.cmd'))) {
    throw "Maven not found at $mavenHome"
}

[Environment]::SetEnvironmentVariable('JAVA_HOME', $jdkHome, 'User')
[Environment]::SetEnvironmentVariable('MAVEN_HOME', $mavenHome, 'User')

$userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
$required = @("$jdkHome\bin", "$mavenHome\bin")
$parts = @()
$parts += $required
if ($userPath) { $parts += ($userPath -split ';') }
$parts = $parts | Where-Object { $_ -and $_.Trim() -ne '' } | Select-Object -Unique
[Environment]::SetEnvironmentVariable('Path', ($parts -join ';'), 'User')

$env:JAVA_HOME = $jdkHome
$env:MAVEN_HOME = $mavenHome
$env:Path = "$jdkHome\bin;$mavenHome\bin;$env:Path"

Write-Host "Environment updated for current shell and user profile."
java -version
mvn -v

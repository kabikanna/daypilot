# Load .env file and start Spring Boot
$envFile = Join-Path $PSScriptRoot ".env"
Get-Content $envFile | ForEach-Object {
    if ($_ -match '^\s*([^#][^=]+)=(.*)$') {
        [System.Environment]::SetEnvironmentVariable($matches[1].Trim(), $matches[2].Trim(), "Process")
    }
}

$env:JAVA_HOME = "C:\Users\kabil\.jdks\jdk-21.0.13+9"
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"

& "C:\Users\kabil\.m2\wrapper\apache-maven-3.9.9\bin\mvn.cmd" spring-boot:run

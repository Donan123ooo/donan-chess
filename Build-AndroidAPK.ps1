$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

$jdkBase = "$env:LOCALAPPDATA\Programs\jdk-21"
$sdkBase = "$env:LOCALAPPDATA\Android\Sdk"
$javaExe = Get-ChildItem -Path $jdkBase -Filter "java.exe" -Recurse | Select-Object -First 1
if (-not $javaExe) { throw "OpenJDK 21 not found under $jdkBase" }
$env:JAVA_HOME = Split-Path (Split-Path $javaExe.FullName -Parent) -Parent
$env:ANDROID_HOME = $sdkBase
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"

Write-Output "[1/4] Building Donan Chess web bundle..."
# Auto-embed local PC LAN/VPN IPs so the Android APK discovers the PC server automatically on Wi-Fi/LAN
$lanIps = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
  Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' } |
  Sort-Object {
    if ($_.IPAddress -like '192.168.*') { 0 }
    elseif ($_.IPAddress -like '10.*') { 1 }
    elseif ($_.IPAddress -like '172.*') { 2 }
    else { 3 }
  } |
  ForEach-Object { "$($_.IPAddress):3001" }
if ($lanIps) {
  $env:VITE_DEFAULT_LAN_SERVERS = ($lanIps -join ",")
  Write-Output "Embedding LAN servers in APK: $($env:VITE_DEFAULT_LAN_SERVERS)"
}
# Also embed active Public Internet Tunnel URL if the local Donan Chess server is running
try {
  $sInfo = Invoke-RestMethod -Uri "http://127.0.0.1:3001/api/server-info" -TimeoutSec 3 -ErrorAction Stop
  if ($sInfo.publicWsUrl) {
    $env:VITE_DEFAULT_PUBLIC_SERVER = $sInfo.publicWsUrl
    Write-Output "Embedding Public Internet server in APK: $($env:VITE_DEFAULT_PUBLIC_SERVER)"
  }
} catch {
  # Local server or tunnel not active yet
}
& npm.cmd run build
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Output "[2/4] Syncing Capacitor Android project..."
& npx.cmd cap sync android
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Output "[3/4] Compiling signed Release APK via Gradle..."
Push-Location "$PSScriptRoot\android"
try {
  & .\gradlew.bat assembleRelease --no-daemon
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
} finally {
  Pop-Location
}

Write-Output "[4/4] Copying APK to dist-app\DonanChess-Android.apk..."
New-Item -ItemType Directory -Force -Path "$PSScriptRoot\dist-app" | Out-Null
Copy-Item -Force "$PSScriptRoot\android\app\build\outputs\apk\release\app-release.apk" "$PSScriptRoot\dist-app\DonanChess-Android.apk"
Get-Item "$PSScriptRoot\dist-app\DonanChess-Android.apk" | Select-Object FullName, Length

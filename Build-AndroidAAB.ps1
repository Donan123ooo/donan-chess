$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

$jdkBase = "$env:LOCALAPPDATA\Programs\jdk-21"
$sdkBase = "$env:LOCALAPPDATA\Android\Sdk"
$javaExe = Get-ChildItem -Path $jdkBase -Filter "java.exe" -Recurse | Select-Object -First 1
if (-not $javaExe) { throw "OpenJDK 21 not found under $jdkBase" }
$env:JAVA_HOME = Split-Path (Split-Path $javaExe.FullName -Parent) -Parent
$env:ANDROID_HOME = $sdkBase
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"

# Ensure Google Play production bundle uses ONLY the permanent Render 24/7 Cloud URL from .env.production
Remove-Item Env:VITE_DEFAULT_LAN_SERVERS -ErrorAction SilentlyContinue
Remove-Item Env:VITE_DEFAULT_PUBLIC_SERVER -ErrorAction SilentlyContinue

Write-Output "[1/5] Building Donan Chess web bundle for Google Play (Render Cloud URL)..."
& npm.cmd run build
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Output "[2/5] Syncing Capacitor Android project..."
& npx.cmd cap sync android
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Output "[3/5] Compiling signed Release Android App Bundle (.aab)..."
Push-Location "$PSScriptRoot\android"
try {
  & .\gradlew.bat bundleRelease --no-daemon
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
} finally {
  Pop-Location
}

Write-Output "[4/5] Copying signed .aab to dist-app\google-play\DonanChess-GooglePlay.aab..."
$gpDir = "$PSScriptRoot\dist-app\google-play"
New-Item -ItemType Directory -Force -Path $gpDir | Out-Null
$aabSource = "$PSScriptRoot\android\app\build\outputs\bundle\release\app-release.aab"
$aabOut = "$gpDir\DonanChess-GooglePlay.aab"
Copy-Item -Force $aabSource $aabOut
Copy-Item -Force $aabSource "$PSScriptRoot\dist-app\DonanChess-GooglePlay.aab"

Write-Output "[5/5] Verifying AAB signature with jarsigner..."
& "$env:JAVA_HOME\bin\jarsigner.exe" -verify -certs $aabOut | Select-Object -Last 6
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Get-Item $aabOut | Select-Object FullName, Length, LastWriteTime

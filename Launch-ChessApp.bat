@echo off
cd /d "%~dp0"
if exist "dist-app\DonanChess-Portable.exe" (
  start "" "dist-app\DonanChess-Portable.exe"
) else (
  call npm.cmd run app
)

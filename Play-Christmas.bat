@echo off
cd /d "%~dp0"
set "GAME=%~dp0christmas.html"
set "URL=file:///%GAME:\=/%"

if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (
  start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --start-fullscreen --disable-features=Translate --app="%URL%"
  goto :eof
)

if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" (
  start "" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" --start-fullscreen --disable-features=Translate --app="%URL%"
  goto :eof
)

if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
  start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" --start-fullscreen --disable-features=Translate --app="%URL%"
  goto :eof
)

if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" (
  start "" "%LocalAppData%\Google\Chrome\Application\chrome.exe" --start-fullscreen --disable-features=Translate --app="%URL%"
  goto :eof
)

start "" "%GAME%"

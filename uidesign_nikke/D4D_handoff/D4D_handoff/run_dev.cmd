@echo off
setlocal

set "ROOT=%~dp0"
set "FRONTEND=%ROOT%frontend"
set "URL=http://localhost:3100/"

echo [D4D] Preparing port 3100
powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 3100 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }"

if not exist "%FRONTEND%\node_modules" (
  echo [D4D] Installing frontend dependencies...
  pushd "%FRONTEND%"
  call npm.cmd install
  if errorlevel 1 (
    echo [D4D] npm install failed.
    popd
    exit /b 1
  )
  popd
)

echo [D4D] Starting NIKKE frontend on %URL%
start "D4D NIKKE Frontend 3100" cmd /k "cd /d ""%FRONTEND%"" && npm.cmd run dev -- -p 3100"

echo [D4D] Waiting for Next.js...
powershell -NoProfile -Command "$url='%URL%'; for($i=0; $i -lt 40; $i++){ try { $r=Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 2; if($r.StatusCode -eq 200){ Start-Process $url; exit 0 } } catch {}; Start-Sleep -Milliseconds 500 }; Start-Process $url"

echo.
echo Open %URL% in your browser.
echo Keep the opened command window running while developing.
endlocal

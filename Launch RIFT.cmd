@echo off
cd /d "%~dp0"
where npm.cmd >nul 2>&1
if errorlevel 1 (
 echo Pasang Node.js 22.18 atau lebih baru dulu.
 pause
 exit /b 1
)
if not exist node_modules\vite (
 call npm.cmd ci
 if errorlevel 1 (
  pause
  exit /b 1
 )
)
node -e "fetch('http://127.0.0.1:5173/',{signal:AbortSignal.timeout(1500)}).then(r=>r.text()).then(s=>process.exit(s.includes('RIFT Intelligence')?0:1)).catch(()=>process.exit(1))"
if not errorlevel 1 (
 start "" http://127.0.0.1:5173/
 exit /b 0
)
call npm.cmd run dev -- --port 5173 --strictPort --open
pause

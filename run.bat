@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
    echo Node.js is required. Install Node.js 20 or newer, then run this file again.
    goto :error
)

where npm >nul 2>&1
if errorlevel 1 (
    echo npm was not found. Reinstall Node.js with npm, then run this file again.
    goto :error
)

for /f "delims=" %%V in ('node -p "process.versions.node.split('.')[0]"') do set "NODE_MAJOR=%%V"
if not defined NODE_MAJOR goto :node_error
if %NODE_MAJOR% LSS 20 goto :node_error

if not exist ".env" (
    if not exist ".env.example" (
        echo Missing .env.example. Cannot create the configuration file.
        goto :error
    )
    copy /y ".env.example" ".env" >nul
    if errorlevel 1 goto :error
    echo Created .env with the default local MongoDB connection.
)

if not exist "node_modules\concurrently\package.json" (
    echo Installing dependencies...
    if exist "package-lock.json" (
        call npm ci
    ) else (
        call npm install
    )
    if errorlevel 1 goto :error
)

call npm run build
if errorlevel 1 goto :build_error

echo.
echo Starting the HR system. Open http://localhost:3000 in your browser.
echo MongoDB must be running and reachable at the address in .env.
echo Press Ctrl+C to stop the system.
echo.
echo Starting app...
echo.
echo Opening website in browser
start http://localhost:3000
echo.
call npm start
if errorlevel 1 goto :error
exit /b 0


:node_error
echo Node.js 20 or newer is required.
:build_error
echo The system could not be built. Review the message above.
:error
echo.
echo The system could not start. Review the message above.
pause
exit /b 1

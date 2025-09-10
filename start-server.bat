@echo off
echo ============================================
echo   CYBER-AWARE TNI AU LMS SERVER
echo   Starting Production Server...
echo ============================================

cd /d "C:\Users\azzam\CyberAwareAU\frontend"

echo Checking Node.js version...
node --version
npm --version

echo.
echo Your IP addresses:
ipconfig | findstr "IPv4"

echo.
echo Building production version...
call npm run build

if %ERRORLEVEL% NEQ 0 (
    echo Build failed! Check for errors above.
    pause
    exit /b 1
)

echo.
echo Starting production server on all interfaces (0.0.0.0:3001)...
echo Server will be accessible from:
echo - Local: http://localhost:3001
echo - Network: http://192.168.101.160:3001
echo - Network: http://192.168.193.1:3001
echo - Network: http://192.168.85.1:3001
echo.
echo DEMO LOGIN:
echo Admin: admin@tni.au.mil.id / admin123
echo User:  demo@tni.au.mil.id / demo123
echo.
echo Press Ctrl+C to stop the server
echo ============================================

set HOST=0.0.0.0
set PORT=3001
call npm start

echo.
echo Server stopped. Press any key to exit...
pause

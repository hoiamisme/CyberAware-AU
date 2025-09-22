@echo off
title CYBER SECURITY AWARENESS TNI AU LMS - Quick Test
echo ========================================
echo   TESTING LMS CONNECTION
echo ========================================

echo Testing localhost...
curl -s http://localhost:3001 >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✅ Local access: http://localhost:3001 - OK
) else (
    echo ❌ Local access: FAILED - Server not running?
)

echo.
echo Testing network access...
curl -s http://192.168.101.160:3001 >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✅ Network access: http://192.168.101.160:3001 - OK
) else (
    echo ❌ Network access: FAILED - Check firewall
)

echo.
echo Current IP addresses:
ipconfig | findstr "IPv4"

echo.
echo ========================================
echo Test completed. Press any key to exit...
pause

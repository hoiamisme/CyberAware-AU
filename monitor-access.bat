@echo off
title CYBER-AWARE TNI AU - Real-time Access Monitor
color 0A
echo ========================================
echo   CYBER-AWARE TNI AU ACCESS MONITOR
echo ========================================
echo.

:MAIN_MENU
echo [1] Cek Status Server
echo [2] Monitor Real-time Connections
echo [3] Test Network Access
echo [4] Lihat IP yang Bisa Akses
echo [5] Cek Port Forwarding
echo [6] Exit
echo.
set /p choice="Pilih opsi (1-6): "

if "%choice%"=="1" goto CHECK_SERVER
if "%choice%"=="2" goto MONITOR_CONNECTIONS
if "%choice%"=="3" goto TEST_NETWORK
if "%choice%"=="4" goto SHOW_IPS
if "%choice%"=="5" goto CHECK_PORT_FORWARD
if "%choice%"=="6" goto EXIT
goto MAIN_MENU

:CHECK_SERVER
echo.
echo ========================================
echo   CHECKING SERVER STATUS
echo ========================================
echo Testing localhost:3001...
curl -s http://localhost:3001 >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✅ Server RUNNING on port 3001
) else (
    echo ❌ Server NOT RUNNING - Start with npm start
)

echo.
echo Checking process...
netstat -ano | findstr ":3001"
if %ERRORLEVEL% EQU 0 (
    echo ✅ Port 3001 is active
) else (
    echo ❌ Port 3001 not found
)

echo.
pause
goto MAIN_MENU

:MONITOR_CONNECTIONS
echo.
echo ========================================
echo   REAL-TIME CONNECTION MONITOR
echo ========================================
echo Monitoring connections to port 3001...
echo Press Ctrl+C to stop monitoring
echo.

:MONITOR_LOOP
netstat -an | findstr ":3001" | findstr "ESTABLISHED"
timeout /t 2 >nul
goto MONITOR_LOOP

:TEST_NETWORK
echo.
echo ========================================
echo   TESTING NETWORK ACCESS
echo ========================================

echo Current IP addresses:
ipconfig | findstr "IPv4"

echo.
echo Testing network interfaces...

echo Testing 192.168.101.160:3001...
curl -s http://192.168.101.160:3001 >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✅ Accessible from 192.168.101.160
) else (
    echo ❌ Not accessible from 192.168.101.160
)

echo Testing 192.168.193.1:3001...
curl -s http://192.168.193.1:3001 >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✅ Accessible from 192.168.193.1
) else (
    echo ❌ Not accessible from 192.168.193.1
)

echo Testing 192.168.85.1:3001...
curl -s http://192.168.85.1:3001 >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✅ Accessible from 192.168.85.1
) else (
    echo ❌ Not accessible from 192.168.85.1
)

echo.
pause
goto MAIN_MENU

:SHOW_IPS
echo.
echo ========================================
echo   IP ADDRESSES YANG BISA AKSES LMS
echo ========================================

echo Local Access:
echo ✅ http://localhost:3001
echo ✅ http://127.0.0.1:3001
echo.

echo Network Access (Internal):
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr "IPv4"') do (
    for /f "tokens=1" %%b in ("%%a") do (
        echo ✅ http://%%b:3001
    )
)

echo.
echo External Access:
echo ❌ Belum dikonfigurasi (butuh port forwarding)
echo ❓ Untuk akses dari internet, setup port forwarding di router
echo.

echo Firewall Status:
netsh advfirewall firewall show rule name="LMS TNI AU Port 3001" >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✅ Firewall rule exists for port 3001
) else (
    echo ❌ Firewall rule MISSING - run: 
    echo    netsh advfirewall firewall add rule name="LMS TNI AU Port 3001" dir=in action=allow protocol=TCP localport=3001
)

echo.
pause
goto MAIN_MENU

:CHECK_PORT_FORWARD
echo.
echo ========================================
echo   PORT FORWARDING CHECK
echo ========================================

echo Checking if port 3001 is forwarded...
echo.

echo Default Gateway:
ipconfig | findstr "Default Gateway"

echo.
echo To check port forwarding:
echo 1. Open router admin panel (usually 192.168.1.1 or 192.168.0.1)
echo 2. Look for "Port Forwarding" or "Virtual Server"
echo 3. Check if port 3001 is forwarded to this PC
echo.

echo Current public IP (if available):
curl -s https://ipinfo.io/ip 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Cannot get public IP - no internet or blocked
)

echo.
pause
goto MAIN_MENU

:EXIT
echo.
echo Monitoring stopped. Goodbye!
exit

pause

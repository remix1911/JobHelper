@echo off
chcp 65001 >nul
title JobHelper Server Management

:MENU
cls
echo.
echo ##############################################################
echo #                JobHelper Server Management                 #
echo ##############################################################
echo.
echo Current Status:
echo.

REM Check Backend Status
powershell -Command "try { $tcp = New-Object System.Net.Sockets.TCPClient; $tcp.Connect('localhost', 3002); $tcp.Close(); Write-Host 'Backend: Running' } catch { Write-Host 'Backend: Stopped' }"
echo.

REM Check Frontend Status  
powershell -Command "try { $tcp = New-Object System.Net.Sockets.TCPClient; $tcp.Connect('localhost', 8082); $tcp.Close(); Write-Host 'Frontend: Running' } catch { Write-Host 'Frontend: Stopped' }"
echo.

echo 1. Start Server
echo 2. Stop Server
echo 3. Restart Server
echo 4. Exit
echo.
set /p "choice=Enter your choice: "

if "%choice%"=="1" goto START
if "%choice%"=="2" goto STOP
if "%choice%"=="3" goto RESTART
if "%choice%"=="4" goto EXIT

echo Invalid input!
pause
goto MENU

:START
echo Starting servers...
echo.

REM Start Backend
start "JobHelper Backend" cmd /k "cd /d E:\Kaisar\MyProjects\Getjob\backend && npm start"
timeout /t 5 /nobreak >nul

REM Check Backend
powershell -Command "try { $tcp = New-Object System.Net.Sockets.TCPClient; $tcp.Connect('localhost', 3002); $tcp.Close(); Write-Host 'Backend started successfully!' } catch { Write-Host 'Backend start failed!' }"
echo.

REM Start Frontend
start "JobHelper Frontend" cmd /k "cd /d E:\Kaisar\MyProjects\Getjob\frontend && npm run preview -- --port 8082 --host 0.0.0.0"
timeout /t 5 /nobreak >nul

REM Check Frontend
powershell -Command "try { $tcp = New-Object System.Net.Sockets.TCPClient; $tcp.Connect('localhost', 8082); $tcp.Close(); Write-Host 'Frontend started successfully!' } catch { Write-Host 'Frontend start failed!' }"
echo.

echo Server start completed!
echo Frontend: http://localhost:8082
echo Backend: http://localhost:3002
echo.
pause
goto MENU

:STOP
echo Stopping servers...
echo.

taskkill /F /IM node.exe >nul 2>&1
if %errorlevel%==0 (
    echo Servers stopped successfully!
) else (
    echo No running servers found.
)
echo.
pause
goto MENU

:RESTART
echo Restarting servers...
echo.

taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 /nobreak >nul

start "JobHelper Backend" cmd /k "cd /d E:\Kaisar\MyProjects\Getjob\backend && npm start"
timeout /t 5 /nobreak >nul

start "JobHelper Frontend" cmd /k "cd /d E:\Kaisar\MyProjects\Getjob\frontend && npm run preview -- --port 8082 --host 0.0.0.0"
timeout /t 5 /nobreak >nul

echo Server restart completed!
echo.
pause
goto MENU

:EXIT
exit
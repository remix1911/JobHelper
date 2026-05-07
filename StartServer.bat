@echo off
title JobHelper Server Manager

:MENU
cls
echo.
echo ##############################################################
echo #              JobHelper Server Manager                      #
echo ##############################################################
echo.
echo Select an option:
echo.
echo 1. Start Server (Backend + Frontend)
echo 2. Stop Server
echo 3. Restart Server
echo 4. Check Status
echo 5. Exit
echo.
set "choice="
set /p "choice=Enter number (1-5): "

if "%choice%"=="1" goto START
if "%choice%"=="2" goto STOP
if "%choice%"=="3" goto RESTART
if "%choice%"=="4" goto STATUS
if "%choice%"=="5" goto EXIT

echo Invalid input! Please enter 1-5.
pause
goto MENU

:START
cls
echo.
echo Starting servers...
echo.

echo Starting Backend...
cd /d "E:\Kaisar\MyProjects\Getjob\backend"
start "JobHelper Backend" cmd /k "npm start"
echo Waiting for backend...
timeout /t 8 /nobreak >nul

echo.
echo Starting Frontend...
cd /d "E:\Kaisar\MyProjects\Getjob\frontend"
start "JobHelper Frontend" cmd /k "npm run preview -- --port 8082"
echo Waiting for frontend...
timeout /t 8 /nobreak >nul

echo.
echo Server start completed!
echo Frontend: http://localhost:8082
echo Backend: http://localhost:3002
echo.
pause
goto MENU

:STOP
cls
echo.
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
cls
echo.
echo Restarting servers...
echo.

echo Stopping existing servers...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 3 /nobreak >nul

echo.
echo Starting new servers...
cd /d "E:\Kaisar\MyProjects\Getjob\backend"
start "JobHelper Backend" cmd /k "npm start"
timeout /t 8 /nobreak >nul
cd /d "E:\Kaisar\MyProjects\Getjob\frontend"
start "JobHelper Frontend" cmd /k "npm run preview -- --port 8082"
timeout /t 8 /nobreak >nul

echo.
echo Server restart completed!
echo.
pause
goto MENU

:STATUS
cls
echo.
echo Server Status Check
echo ##############################################################
echo.

echo Backend Service (Port 3002):
powershell -Command "try { $tcp = New-Object System.Net.Sockets.TCPClient; $tcp.Connect('localhost', 3002); $tcp.Close(); Write-Host 'Running' } catch { Write-Host 'Stopped' }"
echo.

echo Frontend Service (Port 8082):
powershell -Command "try { $tcp = New-Object System.Net.Sockets.TCPClient; $tcp.Connect('localhost', 8082); $tcp.Close(); Write-Host 'Running' } catch { Write-Host 'Stopped' }"
echo.

echo Running Processes:
tasklist /FI "IMAGENAME eq node.exe" 2>NUL | find /I "node.exe"
if %errorlevel%==1 (
    echo No Node.js processes
)
echo.

echo ##############################################################
echo.
pause
goto MENU

:EXIT
echo.
echo Exiting...
exit
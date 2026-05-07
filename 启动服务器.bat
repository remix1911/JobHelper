@echo off
chcp 65001 >nul
title JobHelper 服务器管理

:MENU
cls
echo.
echo ##############################################################
echo #              JobHelper 服务器管理工具                      #
echo ##############################################################
echo.
echo 请选择操作:
echo.
echo 1. 启动服务器 (后端 + 前端)
echo 2. 关闭服务器
echo 3. 重启服务器
echo 4. 查看状态
echo 5. 退出
echo.
set "choice="
set /p "choice=请输入数字(1-5): "

if "%choice%"=="1" goto START
if "%choice%"=="2" goto STOP
if "%choice%"=="3" goto RESTART
if "%choice%"=="4" goto STATUS
if "%choice%"=="5" goto EXIT

echo 输入无效，请输入1-5之间的数字
pause
goto MENU

:START
cls
echo.
echo 正在启动服务器...
echo.

echo 启动后端服务...
cd /d "E:\Kaisar\MyProjects\Getjob\backend"
start "JobHelper Backend" cmd /k "npm start"
echo 等待后端启动...
timeout /t 8 /nobreak >nul

echo.
echo 启动前端服务...
cd /d "E:\Kaisar\MyProjects\Getjob\frontend"
start "JobHelper Frontend" cmd /k "npm run preview -- --port 8082"
echo 等待前端启动...
timeout /t 8 /nobreak >nul

echo.
echo 服务器启动完成!
echo 前端页面: http://localhost:8082
echo 后端API: http://localhost:3002
echo.
pause
goto MENU

:STOP
cls
echo.
echo 正在关闭服务器...
echo.

taskkill /F /IM node.exe >nul 2>&1
if %errorlevel%==0 (
    echo 服务器已关闭!
) else (
    echo 没有运行中的服务器。
)
echo.
pause
goto MENU

:RESTART
cls
echo.
echo 正在重启服务器...
echo.

echo 关闭现有服务器...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 3 /nobreak >nul

echo.
echo 启动新服务器...
cd /d "E:\Kaisar\MyProjects\Getjob\backend"
start "JobHelper Backend" cmd /k "npm start"
timeout /t 8 /nobreak >nul
cd /d "E:\Kaisar\MyProjects\Getjob\frontend"
start "JobHelper Frontend" cmd /k "npm run preview -- --port 8082"
timeout /t 8 /nobreak >nul

echo.
echo 服务器重启完成!
echo.
pause
goto MENU

:STATUS
cls
echo.
echo 服务器状态检查
echo ##############################################################
echo.

echo 后端服务 (端口 3002):
powershell -Command "try { $tcp = New-Object System.Net.Sockets.TCPClient; $tcp.Connect('localhost', 3002); $tcp.Close(); Write-Host '运行中' } catch { Write-Host '未运行' }"
echo.

echo 前端服务 (端口 8082):
powershell -Command "try { $tcp = New-Object System.Net.Sockets.TCPClient; $tcp.Connect('localhost', 8082); $tcp.Close(); Write-Host '运行中' } catch { Write-Host '未运行' }"
echo.

echo 运行中的进程:
tasklist /FI "IMAGENAME eq node.exe" 2>NUL | find /I "node.exe"
if %errorlevel%==1 (
    echo 无 Node.js 进程
)
echo.

echo ##############################################################
echo.
pause
goto MENU

:EXIT
echo.
echo 退出服务器管理工具
exit
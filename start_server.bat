@echo off
chcp 65001 >nul
title JobHelper 服务器管理

:MENU
cls
echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                    JobHelper 服务器管理                      ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.
echo  当前状态:
echo  ├─ 后端服务: %SERVER_STATUS%
echo  └─ 前端服务: %FRONTEND_STATUS%
echo.
echo  请选择操作:
echo  ┌────────────────────────────────────────────────────────────┐
echo  │ 1. 启动服务器 (后端 + 前端)                               │
echo  │ 2. 关闭服务器 (后端 + 前端)                               │
echo  │ 3. 重启服务器                                             │
echo  │ 4. 查看服务器状态                                         │
echo  │ 5. 退出                                                   │
echo  └────────────────────────────────────────────────────────────┘
echo.
set /p "choice=请输入数字选择: "

if "%choice%"=="1" goto START_SERVER
if "%choice%"=="2" goto STOP_SERVER
if "%choice%"=="3" goto RESTART_SERVER
if "%choice%"=="4" goto CHECK_STATUS
if "%choice%"=="5" goto EXIT

echo.
echo ⚠️  无效输入，请输入 1-5 之间的数字
pause
goto MENU

:START_SERVER
echo.
echo 🚀 正在启动服务器...
echo.

echo [1/2] 启动后端服务...
start "JobHelper Backend" cmd /k "cd /d E:\Kaisar\MyProjects\Getjob\backend && npm start"
timeout /t 3 /nobreak >nul

echo [2/2] 启动前端服务...
start "JobHelper Frontend" cmd /k "cd /d E:\Kaisar\MyProjects\Getjob\frontend && npm run preview -- --port 8082 --host 0.0.0.0"
timeout /t 3 /nobreak >nul

echo.
echo ✅ 服务器启动完成!
echo.
echo 访问地址: http://localhost:8082
echo 后端API: http://localhost:3002
echo.
pause
goto MENU

:STOP_SERVER
echo.
echo 🛑 正在关闭服务器...
echo.

echo [1/2] 关闭后端服务...
taskkill /F /IM node.exe /FI "WINDOWTITLE eq JobHelper Backend" >nul 2>&1
if %errorlevel%==0 (
    echo ✅ 后端服务已关闭
) else (
    echo ⚠️  后端服务未运行或关闭失败
)

echo [2/2] 关闭前端服务...
taskkill /F /IM node.exe /FI "WINDOWTITLE eq JobHelper Frontend" >nul 2>&1
if %errorlevel%==0 (
    echo ✅ 前端服务已关闭
) else (
    echo ⚠️  前端服务未运行或关闭失败
)

echo.
echo ✅ 服务器关闭完成!
echo.
pause
goto MENU

:RESTART_SERVER
echo.
echo 🔄 正在重启服务器...
echo.

echo [1/2] 关闭现有服务...
taskkill /F /IM node.exe /FI "WINDOWTITLE eq JobHelper Backend" >nul 2>&1
taskkill /F /IM node.exe /FI "WINDOWTITLE eq JobHelper Frontend" >nul 2>&1
timeout /t 2 /nobreak >nul

echo [2/2] 启动新服务...
start "JobHelper Backend" cmd /k "cd /d E:\Kaisar\MyProjects\Getjob\backend && npm start"
timeout /t 3 /nobreak >nul
start "JobHelper Frontend" cmd /k "cd /d E:\Kaisar\MyProjects\Getjob\frontend && npm run preview -- --port 8082 --host 0.0.0.0"
timeout /t 3 /nobreak >nul

echo.
echo ✅ 服务器重启完成!
echo.
echo 访问地址: http://localhost:8082
echo.
pause
goto MENU

:CHECK_STATUS
cls
echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                    服务器状态检查                            ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

echo 📡 检查后端服务 (端口 3002)...
powershell -Command "try { $wc = New-Object System.Net.WebClient; $wc.DownloadString('http://localhost:3002/api/stats/dashboard'); Write-Host '✅ 后端服务运行正常' } catch { Write-Host '❌ 后端服务未运行或异常' }"
echo.

echo 📡 检查前端服务 (端口 8082)...
powershell -Command "try { $wc = New-Object System.Net.WebClient; $wc.DownloadString('http://localhost:8082'); Write-Host '✅ 前端服务运行正常' } catch { Write-Host '❌ 前端服务未运行或异常' }"
echo.

echo 📡 检查邮箱配置...
powershell -Command "try { $wc = New-Object System.Net.WebClient; $result = $wc.DownloadString('http://localhost:3002/api/email/verify'); if ($result -match 'success') { Write-Host '✅ 邮箱配置正常' } else { Write-Host '⚠️  邮箱配置状态未知' } } catch { Write-Host '❌ 无法检查邮箱状态' }"
echo.

echo 📊 检查数据库...
if exist "E:\Kaisar\MyProjects\Getjob\backend\data\jobs.json" (
    echo ✅ 数据库文件存在
) else (
    echo ❌ 数据库文件不存在
)
echo.

pause
goto MENU

:EXIT
echo.
echo 👋 感谢使用 JobHelper 服务器管理
echo.
exit
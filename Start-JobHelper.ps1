<#
JobHelper Server Management Script
#>

$ErrorActionPreference = "SilentlyContinue"

function Show-Menu {
    Clear-Host
    Write-Host ""
    Write-Host "##############################################################"
    Write-Host "#                JobHelper Server Management                 #"
    Write-Host "##############################################################"
    Write-Host ""
    Write-Host "Current Status:"
    Write-Host " - Backend: $(Get-ServiceStatus 3002)"
    Write-Host " - Frontend: $(Get-ServiceStatus 8082)"
    Write-Host ""
    Write-Host "Choose an option:"
    Write-Host " 1. Start Server (Backend + Frontend)"
    Write-Host " 2. Stop Server"
    Write-Host " 3. Restart Server"
    Write-Host " 4. Check Status"
    Write-Host " 5. Exit"
    Write-Host ""
}

function Get-ServiceStatus {
    param([int]$Port)
    $tcp = New-Object System.Net.Sockets.TCPClient
    try {
        $tcp.Connect("localhost", $Port)
        $tcp.Close()
        return "Running"
    } catch {
        return "Stopped"
    }
}

function Start-Server {
    Write-Host ""
    Write-Host "Starting server..."
    Write-Host ""

    if (Get-ServiceStatus 3002 -eq "Running") {
        Write-Host "Backend already running"
    } else {
        Write-Host "[1/2] Starting Backend..."
        Start-Process -FilePath "npm" -ArgumentList "start" -WorkingDirectory "E:\Kaisar\MyProjects\Getjob\backend" -WindowStyle Normal
        Start-Sleep -Seconds 5
        if (Get-ServiceStatus 3002 -eq "Running") {
            Write-Host "Backend started successfully"
        } else {
            Write-Host "Backend start failed"
        }
    }

    if (Get-ServiceStatus 8082 -eq "Running") {
        Write-Host "Frontend already running"
    } else {
        Write-Host "[2/2] Starting Frontend..."
        Start-Process -FilePath "npm" -ArgumentList "run preview -- --port 8082 --host 0.0.0.0" -WorkingDirectory "E:\Kaisar\MyProjects\Getjob\frontend" -WindowStyle Normal
        Start-Sleep -Seconds 5
        if (Get-ServiceStatus 8082 -eq "Running") {
            Write-Host "Frontend started successfully"
        } else {
            Write-Host "Frontend start failed"
        }
    }

    Write-Host ""
    Write-Host "Server start completed!"
    Write-Host "Frontend: http://localhost:8082"
    Write-Host "Backend: http://localhost:3002"
    Write-Host ""
}

function Stop-Server {
    Write-Host ""
    Write-Host "Stopping server..."
    Write-Host ""

    Write-Host "Stopping Backend..."
    Get-Process node | Where-Object { $_.MainWindowTitle -match "JobHelper Backend" } | Stop-Process -Force
    Write-Host "Backend stopped"

    Write-Host "Stopping Frontend..."
    Get-Process node | Where-Object { $_.MainWindowTitle -match "JobHelper Frontend" } | Stop-Process -Force
    Write-Host "Frontend stopped"

    Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
    Write-Host ""
    Write-Host "Server stopped!"
    Write-Host ""
}

function Show-Status {
    Clear-Host
    Write-Host ""
    Write-Host "##############################################################"
    Write-Host "#                    Server Status Check                    #"
    Write-Host "##############################################################"
    Write-Host ""

    Write-Host "Backend Service (Port 3002)"
    if (Get-ServiceStatus 3002 -eq "Running") {
        Write-Host "   OK"
    } else {
        Write-Host "   NOT RUNNING"
    }

    Write-Host ""
    Write-Host "Frontend Service (Port 8082)"
    if (Get-ServiceStatus 8082 -eq "Running") {
        Write-Host "   OK"
    } else {
        Write-Host "   NOT RUNNING"
    }

    Write-Host ""
    Write-Host "Database Files"
    $files = @("jobs.json", "resumes.json", "blacklist.json", "logs.json")
    foreach ($f in $files) {
        $path = "E:\Kaisar\MyProjects\Getjob\backend\data\$f"
        if (Test-Path $path) {
            Write-Host "   $f - OK"
        } else {
            Write-Host "   $f - MISSING"
        }
    }

    Write-Host ""
    Write-Host "Running Processes"
    $procs = Get-Process node -ErrorAction SilentlyContinue
    if ($procs) {
        foreach ($p in $procs) {
            Write-Host "   $($p.MainWindowTitle) (PID: $($p.Id))"
        }
    } else {
        Write-Host "   No Node.js processes"
    }

    Write-Host ""
    Write-Host "Press any key to continue..."
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
}

do {
    Show-Menu
    $choice = Read-Host "Enter your choice"

    switch ($choice) {
        "1" { Start-Server }
        "2" { Stop-Server }
        "3" { Stop-Server; Start-Sleep -Seconds 2; Start-Server }
        "4" { Show-Status }
        "5" { exit }
        default { Write-Host "Invalid input, please enter 1-5"; Start-Sleep -Seconds 2 }
    }

    if ($choice -ne "4") {
        Write-Host "Press any key to continue..."
        $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    }
} while ($true)
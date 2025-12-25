# Script to add Expo Firewall Rules
# Run as Administrator: Right-click PowerShell > Run as Administrator

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Expo Firewall Rules Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if running as Administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Write-Host "ERROR: This script must be run as Administrator!" -ForegroundColor Red
    Write-Host "Right-click PowerShell and select 'Run as Administrator'" -ForegroundColor Yellow
    exit 1
}

Write-Host "Adding Expo Firewall Rules..." -ForegroundColor Green
Write-Host ""

# Remove existing rules first (to avoid duplicates)
Write-Host "Removing existing Expo rules..." -ForegroundColor Yellow
Remove-NetFirewallRule -DisplayName "Expo Dev Server - Port 8081" -ErrorAction SilentlyContinue
Remove-NetFirewallRule -DisplayName "Expo Dev Server - Port 8082" -ErrorAction SilentlyContinue
Remove-NetFirewallRule -DisplayName "Expo Dev Server - Port 19000" -ErrorAction SilentlyContinue
Remove-NetFirewallRule -DisplayName "Expo Dev Server - Port 19001" -ErrorAction SilentlyContinue

# Allow Expo Dev Server on common ports
Write-Host "Adding new firewall rules..." -ForegroundColor Yellow
New-NetFirewallRule -DisplayName "Expo Dev Server - Port 8081" -Direction Inbound -LocalPort 8081 -Protocol TCP -Action Allow -Profile Private,Public | Out-Null
New-NetFirewallRule -DisplayName "Expo Dev Server - Port 8082" -Direction Inbound -LocalPort 8082 -Protocol TCP -Action Allow -Profile Private,Public | Out-Null
New-NetFirewallRule -DisplayName "Expo Dev Server - Port 19000" -Direction Inbound -LocalPort 19000 -Protocol TCP -Action Allow -Profile Private,Public | Out-Null
New-NetFirewallRule -DisplayName "Expo Dev Server - Port 19001" -Direction Inbound -LocalPort 19001 -Protocol TCP -Action Allow -Profile Private,Public | Out-Null

# Also allow Node.js if found
$nodePath = Get-Command node -ErrorAction SilentlyContinue
if ($nodePath) {
    Write-Host "Allowing Node.js through firewall..." -ForegroundColor Yellow
    $nodeExe = $nodePath.Source
    New-NetFirewallRule -DisplayName "Node.js - Expo Development" -Program $nodeExe -Direction Inbound -Action Allow -Profile Private,Public -ErrorAction SilentlyContinue | Out-Null
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  Firewall rules added successfully!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "You can now use:" -ForegroundColor Yellow
Write-Host "  npm run start:lan" -ForegroundColor Cyan
Write-Host "  or" -ForegroundColor Yellow
Write-Host "  npx expo start --lan" -ForegroundColor Cyan
Write-Host ""
Write-Host "Make sure your phone and computer are on the same WiFi!" -ForegroundColor Yellow
Write-Host ""


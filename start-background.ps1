# Script PowerShell para iniciar Amparo Service em Background
# Uso: .\start-background.ps1
# Direitos: Requer permissões normais de usuário

$ErrorActionPreference = "Stop"

# Configurações
$BackendPath = "C:\Users\ENGENHARIA\Desktop\AmparoServicePRograma\backend"
$FrontendPath = "C:\Users\ENGENHARIA\Desktop\AmparoServicePRograma\frontend\amp_ser"
$MySQLPath = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"

Write-Host "════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  Amparo Service - Background Launcher" -ForegroundColor Green
Write-Host "════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Verificar MySQL
Write-Host "🔍 Verificando MySQL..." -ForegroundColor Yellow
try {
    & $MySQLPath -u root -pcastellani -e "SELECT 1" > $null 2>&1
    Write-Host "✅ MySQL está operacional" -ForegroundColor Green
} catch {
    Write-Host "❌ ERRO: MySQL não está rodando!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Para iniciar MySQL, execute no PowerShell (como admin):" -ForegroundColor Yellow
    Write-Host "  Start-Service MySQL80" -ForegroundColor White
    Write-Host ""
    Read-Host "Pressione Enter para sair"
    exit 1
}

# Iniciar Backend
Write-Host "🚀 Iniciando Backend..." -ForegroundColor Yellow
Push-Location $BackendPath
Start-Process -FilePath "node" -ArgumentList "server.js" -WindowStyle Hidden -PassThru
Write-Host "✅ Backend iniciado em background (porta 5000)" -ForegroundColor Green
Pop-Location

# Aguardar
Start-Sleep -Seconds 2

# Iniciar Frontend
Write-Host "🚀 Iniciando Frontend..." -ForegroundColor Yellow
Push-Location $FrontendPath
Start-Process -FilePath "npm" -ArgumentList "run", "dev" -WindowStyle Hidden -PassThru
Write-Host "✅ Frontend iniciado em background (porta 3000)" -ForegroundColor Green
Pop-Location

Write-Host ""
Write-Host "════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host "  ✨ Amparo Service está rodando em background!" -ForegroundColor Green
Write-Host "════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host ""
Write-Host "📌 Acesse:" -ForegroundColor Cyan
Write-Host "   • Frontend:  http://localhost:3000" -ForegroundColor White
Write-Host "   • Backend:   http://localhost:5000" -ForegroundColor White
Write-Host "   • Health:    http://localhost:5000/health" -ForegroundColor White
Write-Host ""
Write-Host "🔐 Credenciais MySQL:" -ForegroundColor Cyan
Write-Host "   • Host: localhost:3306" -ForegroundColor White
Write-Host "   • User: root" -ForegroundColor White
Write-Host "   • Pass: castellani" -ForegroundColor White
Write-Host ""
Write-Host "⏸️  Para parar os serviços:" -ForegroundColor Yellow
Write-Host "   taskkill /IM node.exe /F" -ForegroundColor White
Write-Host ""
Write-Host "════════════════════════════════════════════════════" -ForegroundColor Green

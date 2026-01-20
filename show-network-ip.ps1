# Script para mostrar IP da rede do Amparo Service
# Use para passar o IP para outros usuários

$ErrorActionPreference = "SilentlyContinue"

# Função para obter IP local
function Get-LocalIP {
    $ipConfig = ipconfig
    $ipLines = $ipConfig | Select-String "IPv4"
    foreach ($line in $ipLines) {
        $ip = $line -replace ".*IPv4.*:\s+", ""
        if ($ip -notmatch "127.0.0.1" -and $ip.Trim().Length -gt 0) {
            return $ip.Trim()
        }
    }
    return "localhost"
}

$IP = Get-LocalIP
$PORT_BACKEND = 5000
$PORT_FRONTEND = 3000

Write-Host ""
Write-Host "════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  🌐 INFORMAÇÕES DE ACESSO - AMPARO SERVICE" -ForegroundColor Green
Write-Host "════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

Write-Host "🖥️  SEU COMPUTADOR:" -ForegroundColor Yellow
Write-Host "   IP Local: $IP" -ForegroundColor White
Write-Host ""

Write-Host "📱 ACESSO LOCAL (Sua Máquina):" -ForegroundColor Yellow
Write-Host "   Frontend: http://localhost:$PORT_FRONTEND" -ForegroundColor White
Write-Host "   Backend:  http://localhost:$PORT_BACKEND" -ForegroundColor White
Write-Host ""

Write-Host "🌐 ACESSO VIA REDE (Para Compartilhar):" -ForegroundColor Yellow
Write-Host "   Frontend: http://$IP`:$PORT_FRONTEND" -ForegroundColor Green
Write-Host "   Backend:  http://$IP`:$PORT_BACKEND" -ForegroundColor Green
Write-Host ""

Write-Host "📋 PARA COMPARTILHAR COM OUTROS USUÁRIOS:" -ForegroundColor Cyan
Write-Host ""
Write-Host "   Peça para eles acessarem em:" -ForegroundColor White
Write-Host "   http://$IP`:$PORT_FRONTEND" -ForegroundColor Yellow
Write-Host ""

Write-Host "   Este é o ÚNICO IP que nunca muda enquanto o servidor estiver rodando!" -ForegroundColor Magenta
Write-Host ""

Write-Host "🔗 COPIAR PARA COMPARTILHAR:" -ForegroundColor Cyan
$urlCopy = "http://$IP`:$PORT_FRONTEND"
Write-Host "   $urlCopy" -ForegroundColor White
$urlCopy | Set-Clipboard
Write-Host "   ✓ URL copiada para área de transferência!" -ForegroundColor Green
Write-Host ""

Write-Host "════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Verificar se o servidor está rodando
$portCheck = Test-NetConnection -ComputerName localhost -Port $PORT_FRONTEND -InformationLevel Quiet
if ($portCheck) {
    Write-Host "✅ Frontend está rodando em http://$IP`:$PORT_FRONTEND" -ForegroundColor Green
} else {
    Write-Host "⚠️  Frontend não detectado. Inicie com start-background.vbs" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Pressione qualquer tecla para sair..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

#!/usr/bin/env pwsh
# Script para testar exportação de PDF completo com dados realistas

Write-Host "Iniciando teste..." -ForegroundColor Green

$jsonPath = ".\test_relatorio_completo.json"

if (-not (Test-Path $jsonPath)) {
    Write-Host "Arquivo nao encontrado!" -ForegroundColor Red
    exit 1
}

$json = Get-Content $jsonPath -Raw

Write-Host "Enviando requisicao para API..." -ForegroundColor Yellow

try {
    Write-Host "Processando..." -ForegroundColor Yellow
    $response = Invoke-WebRequest -Uri "http://localhost:5000/api/relatorios/exportar" `
      -Method POST `
      -Headers @{"Content-Type"="application/json"} `
      -Body $json `
      -TimeoutSec 120
    
    $result = $response.Content | ConvertFrom-Json
    
    Write-Host ""
    Write-Host "PDF exportado com sucesso!" -ForegroundColor Green
    Write-Host "Caminho: $($result.path)"
    Write-Host "Nome: $($result.fileName)"
    Write-Host "Tamanho: $([math]::Round($result.size / 1024, 2)) KB"
    
    if (Test-Path $result.path) {
        Write-Host "Abrindo PDF..." -ForegroundColor Green
        Start-Process $result.path
    }
    
    Write-Host "Teste completado!" -ForegroundColor Green
    
} catch {
    Write-Host "Erro: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

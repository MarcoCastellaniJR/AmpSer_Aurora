@echo off
REM Script para iniciar Amparo Service em background (sem janelas de terminal visíveis)
REM Inicia backend e frontend como processos background

setlocal enabledelayedexpansion

echo ========================================
echo Inicializando Amparo Service em Background
echo ========================================
echo.

REM Verificar se MySQL está rodando
echo Verificando MySQL...
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -pcastellani -e "SELECT 1" > nul 2>&1
if errorlevel 1 (
    echo ERRO: MySQL nao esta rodando ou credenciais incorretas!
    echo.
    echo Para iniciar MySQL, execute:
    echo   Start-Service MySQL80
    echo.
    pause
    exit /b 1
)
echo [OK] MySQL esta rodando
echo.

REM Iniciar backend em background (sem janela visível)
echo Iniciando Backend em background...
start "" /B node "C:\Users\ENGENHARIA\Desktop\AmparoServicePRograma\backend\server.js"
timeout /t 2 /nobreak

REM Iniciar frontend em background
echo Iniciando Frontend em background...
cd "C:\Users\ENGENHARIA\Desktop\AmparoServicePRograma\frontend\amp_ser"
start "" /B npm run dev

echo.
echo ========================================
echo Servicos iniciados em background!
echo ========================================
echo.
echo Frontend:  http://localhost:3000
echo Backend:   http://localhost:5000
echo Banco:     localhost:3306
echo.
echo Tipx: Para parar os servicos, use:
echo   taskkill /IM node.exe /F
echo.
timeout /t 3 /nobreak
exit /b 0

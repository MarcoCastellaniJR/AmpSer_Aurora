@echo off
REM Script para iniciar o projeto Amparo Service
REM Inicia o backend e frontend simultaneamente

echo ========================================
echo Iniciando Amparo Service Project
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo ========================================
echo.

REM Verificar se MySQL está rodando
echo Verificando MySQL...
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -pcastellani -e "SELECT 1" > nul 2>&1
if errorlevel 1 (
    echo ERRO: MySQL nao esta rodando ou credenciais incorretas!
    exit /b 1
)
echo [OK] MySQL esta rodando
echo.

REM Iniciar backend em uma nova janela
echo Iniciando Backend (Node.js + Express)...
start "Amparo Backend" cmd /k "cd /d C:\Users\ENGENHARIA\Desktop\AmparoServicePRograma\backend && echo [Backend] Iniciando... && npm start"
timeout /t 3 /nobreak

REM Iniciar frontend em uma nova janela
echo Iniciando Frontend (Next.js)...
start "Amparo Frontend" cmd /k "cd C:\Users\ENGENHARIA\Desktop\AmparoServicePRograma\frontend\amp_ser && npm run dev"

echo.
echo ========================================
echo Projeto iniciado com sucesso!
echo Frontend: http://localhost:3000
echo Backend: http://localhost:5000
echo Banco MySQL: localhost:3306
echo User: root / Password: castellani
echo ========================================
echo.
pause

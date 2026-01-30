@echo off
REM Script para iniciar o sistema de Orçamentos

echo.
echo ======================================
echo   Sistema de Orcamentos - AMPARO
echo ======================================
echo.

REM Verificar se os diretórios existem
if not exist "backend" (
    echo ERRO: Diretório 'backend' não encontrado!
    pause
    exit /b 1
)

if not exist "frontend\amp_ser" (
    echo ERRO: Diretório 'frontend\amp_ser' não encontrado!
    pause
    exit /b 1
)

echo.
echo Iniciando Backend na porta 5000...
echo.
start "Backend - Node Server" cmd /k "cd backend && npm start"

REM Aguardar um pouco para o backend iniciar
timeout /t 3 /nobreak

echo.
echo Iniciando Frontend na porta 3000...
echo.
start "Frontend - Next.js Dev" cmd /k "cd frontend\amp_ser && npm run dev"

echo.
echo ======================================
echo.
echo ✅ Backend iniciando na porta 5000
echo ✅ Frontend iniciando na porta 3000
echo.
echo Abra o navegador em: http://localhost:3000/ORCAMENTOS
echo.
echo Pressione uma tecla para fechar esta janela...
echo ======================================
echo.

pause

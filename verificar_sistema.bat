@echo off
REM Script de Verificação do Sistema de Orçamentos
cls

echo.
echo ╔════════════════════════════════════════════════════════════════╗
echo ║         VERIFICACAO DO SISTEMA DE ORCAMENTOS                   ║
echo ╚════════════════════════════════════════════════════════════════╝
echo.

REM Verificar Backend
echo [1] Verificando Backend...
tasklist /FI "IMAGENAME eq node.exe" 2>NUL | find /I /N "node.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo     ✅ Backend (Node.js) está RODANDO
) else (
    echo     ❌ Backend (Node.js) NÃO está rodando
)

REM Verificar Frontend
echo.
echo [2] Verificando Frontend...
netstat -ano | findstr :3000 >nul 2>&1
if "%ERRORLEVEL%"=="0" (
    echo     ✅ Frontend (Next.js) está RODANDO na porta 3000
) else (
    echo     ❌ Frontend (Next.js) NÃO está rodando na porta 3000
)

REM Verificar API Backend
echo.
echo [3] Testando API Backend na porta 5000...
powershell -Command "try { $response = Invoke-WebRequest -Uri 'http://localhost:5000/api/orcamentos' -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop; if ($response.StatusCode -eq 200) { Write-Host '     ✅ API está respondendo' } } catch { Write-Host '     ❌ API NÃO está respondendo'; }"

REM Verificar arquivos de configuração
echo.
echo [4] Verificando arquivos de configuração...
if exist "frontend\amp_ser\.env.local" (
    echo     ✅ frontend\.env.local EXISTE
) else (
    echo     ❌ frontend\.env.local NÃO EXISTE
)

if exist "backend\.env" (
    echo     ✅ backend\.env EXISTE
) else (
    echo     ❌ backend\.env NÃO EXISTE
)

REM Verificar páginas do frontend
echo.
echo [5] Verificando páginas do frontend...
if exist "frontend\amp_ser\src\app\ORCAMENTOS\page.tsx" (
    echo     ✅ ORCAMENTOS/page.tsx EXISTE
) else (
    echo     ❌ ORCAMENTOS/page.tsx NÃO EXISTE
)

if exist "frontend\amp_ser\src\app\GER_ORC\page.tsx" (
    echo     ✅ GER_ORC/page.tsx EXISTE
) else (
    echo     ❌ GER_ORC/page.tsx NÃO EXISTE
)

REM Resumo
echo.
echo ╔════════════════════════════════════════════════════════════════╗
echo ║                    RESUMO DO SISTEMA                           ║
echo ╚════════════════════════════════════════════════════════════════╝
echo.
echo  🚀 Para iniciar o sistema COMPLETO:
echo     Duplo-clique em: iniciar_orcamentos.bat
echo.
echo  📖 Para mais informações:
echo     Leia: ORCAMENTOS_READY.md
echo.
echo  🧪 Para fazer testes:
echo     Leia: ORCAMENTOS_TEST_QUICK.md
echo.
echo  📊 Para ver status detalhado:
echo     Leia: ORCAMENTOS_STATUS.md
echo.
echo ═════════════════════════════════════════════════════════════════
echo.

pause

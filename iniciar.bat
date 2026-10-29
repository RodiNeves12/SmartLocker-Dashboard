@echo off
TITLE SmartLocker Web Dashboard
echo ===================================================
echo   Iniciando SmartLocker Web Dashboard (Vite)
echo ===================================================
echo.

if not exist .env (
    echo [AVISO] Arquivo .env nao encontrado. Criando modelo padrao...
    echo VITE_API_BASE_URL=http://localhost:8000 > .env
)

npm run dev -- --host 0.0.0.0
pause
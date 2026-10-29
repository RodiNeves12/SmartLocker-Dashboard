#!/usr/bin/env bash

echo "==================================================="
echo "  Iniciando SmartLocker Web Dashboard (Vite)"
echo "==================================================="
echo ""

if [ ! -f .env ]; then
    echo "[AVISO] Arquivo .env não encontrado. Criando modelo padrão..."
    echo "VITE_API_BASE_URL=http://localhost:8000" > .env
fi

npm run dev -- --host 0.0.0.0
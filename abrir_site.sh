#!/usr/bin/env bash
set -e
echo "=== FELIZ ANO NOVO 2027 — Painel Gerador + Homenagem Automática ==="
echo "Abrindo http://localhost:8000 ..."
(sleep 1 && (xdg-open "http://localhost:8000" 2>/dev/null || open "http://localhost:8000" 2>/dev/null || true)) &
python3 -m http.server 8000 --directory web

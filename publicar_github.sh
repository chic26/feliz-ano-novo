#!/usr/bin/env bash
set -e
echo "=== PUBLICAR NO GITHUB (FELIZ ANO NOVO 2027) ==="
read -rp "Cole a URL do repositório vazio no GitHub: " REPO_URL
if [ -z "$REPO_URL" ]; then
  echo "URL vazia. Cancelado."
  exit 1
fi
git init -b main
git add .
git commit -m "Homenagem Feliz Ano Novo 2027 em C++20/WebAssembly"
git remote remove origin 2>/dev/null || true
git remote add origin "$REPO_URL"
git push -u origin main
echo ""
echo "PRONTO! No GitHub, ative: Settings -> Pages -> Source: GitHub Actions"

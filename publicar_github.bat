@echo off
chcp 65001 >nul
echo ================================================================
echo   PUBLICAR NO GITHUB (PASSO A PASSO AUTOMATICO)
echo ================================================================
echo.
set /p REPO_URL=Cole a URL do seu repositorio vazio no GitHub (ex: https://github.com/usuario/feliz-ano-novo-2027.git): 
if "%REPO_URL%"=="" (
  echo URL vazia. Cancelado.
  pause
  exit /b 1
)
git init -b main
git add .
git commit -m "Homenagem Feliz Ano Novo 2027 em C++20/WebAssembly"
git remote remove origin >nul 2>nul
git remote add origin "%REPO_URL%"
git push -u origin main
echo.
echo [PRONTO!] Agora va no GitHub:
echo   Settings ^> Pages ^> Source: GitHub Actions
echo Em ~2 minutos o site com C++20/WebAssembly estara no ar!
pause

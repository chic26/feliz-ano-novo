@echo off
chcp 65001 >nul
echo ================================================================
echo   FELIZ ANO NOVO 2027 - Homenagem Automatica (Local Preview)
echo   De: Francisco Gambarra e familia
echo   Para: Tiago Sarmento e familia
echo ================================================================
echo.
where python >nul 2>nul
if %errorlevel% neq 0 (
  echo [AVISO] Python nao encontrado. Instale o Python 3 ou publique no GitHub Pages!
  pause
  exit /b 1
)
echo Abrindo servidor local em http://localhost:8000 ...
start "" http://localhost:8000
python -m http.server 8000 --directory web

@echo off
setlocal
cd /d "%~dp0"
title Palavra Proibida
where node.exe >nul 2>&1
if errorlevel 1 goto semnode
where npm.cmd >nul 2>&1
if errorlevel 1 goto semnode

if not exist "node_modules\.bin\vite.cmd" (
  echo Primeira execucao. Instalando dependencias, aguarde...
  call npm.cmd install
  if errorlevel 1 goto falhou
)

node -e "fetch('http://127.0.0.1:5180/',{signal:AbortSignal.timeout(2000)}).then(r=>r.text()).then(t=>process.exit(t.includes('<title>Palavra Proibida</title>')?0:1)).catch(()=>process.exit(1))"
if not errorlevel 1 (
  start "" "http://127.0.0.1:5180/"
  exit /b 0
)

echo Mantenha esta janela aberta durante a brincadeira.
echo Para encerrar, pressione Ctrl+C ou feche a janela.
call npm.cmd run dev -- --open
if errorlevel 1 goto falhou
exit /b 0

:semnode
echo Instale o Node.js LTS com npm e abra este arquivo novamente.
echo https://nodejs.org/
pause
exit /b 1

:falhou
echo Nao foi possivel iniciar o jogo. Confira a mensagem acima e o README.md.
pause
exit /b 1

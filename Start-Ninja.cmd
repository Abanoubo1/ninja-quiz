@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
where python >nul 2>&1
if not errorlevel 1 (
    python "%~dp0launch_game.py" %*
    if errorlevel 1 pause
    goto :eof
)
where py >nul 2>&1
if not errorlevel 1 (
    py -3 "%~dp0launch_game.py" %*
    if errorlevel 1 pause
    goto :eof
)
echo Python 3 is required to run this local game.
pause

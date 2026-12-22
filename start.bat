@echo off
setlocal
cd /d "%~dp0"

where py >nul 2>nul
if not errorlevel 1 (
    py -3 "%~dp0server.py" %*
    goto :done
)

where python >nul 2>nul
if not errorlevel 1 (
    python "%~dp0server.py" %*
    goto :done
)

echo Python 3 was not found. Please install Python 3 and add it to PATH.
pause
endlocal
exit /b 1

:done
if errorlevel 1 pause
endlocal

@echo off
setlocal
pushd "%~dp0"
if not exist "runner.py" goto unpack
if not exist "ui\lagoon.png" goto unpack
py -3 -c "import sys; sys.exit(sys.version_info < (3,9))" >nul 2>&1
if not errorlevel 1 (
    py -3 play.py
    goto done
)
python -c "import sys; sys.exit(sys.version_info < (3,9))" >nul 2>&1
if not errorlevel 1 (
    python play.py
    goto done
)
echo Please install Python 3.9 or newer from python.org, then run this file again.
pause
goto end
:unpack
echo Extract all files from the ZIP and keep them together before starting.
pause
goto end
:done
if errorlevel 1 pause
:end
popd
endlocal

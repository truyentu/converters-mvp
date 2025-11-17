@echo off
REM DXF to JSON Converter - Portable Windows Wrapper
REM Calls Node.js with CLI script, passing all arguments

REM Get directory where this bat file is located
set SCRIPT_DIR=%~dp0

REM Check if node.exe exists in same directory (portable mode)
if exist "%SCRIPT_DIR%node.exe" (
    "%SCRIPT_DIR%node.exe" "%SCRIPT_DIR%dxf-converter-cli.js" %*
    exit /b %ERRORLEVEL%
)

REM Otherwise use system Node.js (must be in PATH)
where node >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    node "%SCRIPT_DIR%dxf-converter-cli.js" %*
    exit /b %ERRORLEVEL%
) else (
    echo ERROR: Node.js not found!
    echo Please install Node.js from https://nodejs.org/
    echo Or place node.exe in the same folder as this script
    exit /b 1
)
